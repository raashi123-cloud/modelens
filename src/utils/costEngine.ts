import type { Workload } from "../types/workload";
import type { ModelPricing } from "../data/pricing";

const MILLION = 1_000_000;

/*
  MODELENS optimization assumptions

  Routing:
  30% of eligible traffic can use the recommended
  lower-cost model while 70% stays on the current model.

  Routing is an ALTERNATIVE to full model replacement.
  We never add routing savings on top of replacement savings.
*/
export const ROUTING_SHARE = 0.30;

/*
  Meterline committed-capacity discount.

  Applied once, after model pricing, caching and batch
  optimization have been calculated.
*/
export const METERLINE_CAPACITY_DISCOUNT = 0.20;


/* -----------------------------------------
   TYPES
----------------------------------------- */

export type CostBreakdown = {
  baseInputCost: number;
  baseOutputCost: number;

  cacheSavings: number;
  batchSavings: number;
  capacitySavings: number;

  routingSavings: number;

  costAfterCache: number;
  costAfterBatch: number;

  costBeforeCapacity: number;

  totalCost: number;
};

export type OptimizationStrategy =
  | "model-replacement"
  | "routing";

export type OptimizationResult = {
  currentCost: number;
  optimizedCost: number;
  savings: number;
  savingsPercentage: number;

  currentModel: ModelPricing;
  recommendedModel: ModelPricing;

  optimizationStrategy: OptimizationStrategy;

  breakdown: CostBreakdown;
};


/* -----------------------------------------
   BASIC HELPERS
----------------------------------------- */

function tokenCost(
  tokens: number,
  pricePerMillion: number
): number {
  return (tokens / MILLION) * pricePerMillion;
}

function normalizeShare(value: number): number {
  return (
    Math.min(
      100,
      Math.max(
        0,
        Number.isFinite(value) ? value : 0
      )
    ) / 100
  );
}


/* -----------------------------------------
   MODEL COST
-----------------------------------------

   Order:

   1. Normal model pricing
   2. Cache savings
   3. Batch savings on NON-CACHED traffic
   4. Meterline capacity discount

   Cache and batch are deliberately prevented
   from discounting the same input tokens twice.
----------------------------------------- */

function calculateModelCost(
  workload: Workload,
  model: ModelPricing,
  applyCapacityDiscount: boolean
): CostBreakdown {
  const totalInputTokens =
    workload.requestsPerMonth *
    workload.inputTokens;

  const totalOutputTokens =
    workload.requestsPerMonth *
    workload.outputTokens;


  /* -----------------------------------------
     STEP 1 — BASE COST
  ----------------------------------------- */

  const baseInputCost = tokenCost(
    totalInputTokens,
    model.inputPerMillion
  );

  const baseOutputCost = tokenCost(
    totalOutputTokens,
    model.outputPerMillion
  );

  const baseCost =
    baseInputCost +
    baseOutputCost;


  /* -----------------------------------------
     STEP 2 — PROMPT CACHING
  ----------------------------------------- */

  const cacheShare = normalizeShare(
    workload.repeatedPrefixShare
  );

  const cachedInputTokens =
    totalInputTokens * cacheShare;

  let cacheSavings = 0;

  if (
    model.supportsCaching &&
    model.cachedInputPerMillion !== undefined &&
    cachedInputTokens > 0
  ) {
    const normalCachedCost = tokenCost(
      cachedInputTokens,
      model.inputPerMillion
    );

    const actualCachedCost = tokenCost(
      cachedInputTokens,
      model.cachedInputPerMillion
    );

    cacheSavings = Math.max(
      0,
      normalCachedCost - actualCachedCost
    );
  }

  const costAfterCache = Math.max(
    0,
    baseCost - cacheSavings
  );


  /* -----------------------------------------
     STEP 3 — BATCH PROCESSING
  -----------------------------------------

     Important:

     Batch input savings are calculated only
     on input tokens that are NOT already using
     the cache optimization.

     Output tokens are handled separately because
     prompt caching only affects input tokens.
  */

  const batchShare = normalizeShare(
    workload.batchWaitShare
  );

  const batchInputTokens =
    totalInputTokens * batchShare;

  const nonCachedBatchInputTokens =
    batchInputTokens *
    (1 - cacheShare);

  const batchOutputTokens =
    totalOutputTokens * batchShare;

  let batchSavings = 0;

  if (
    model.supportsBatch &&
    model.batchInputPerMillion !== undefined &&
    model.batchOutputPerMillion !== undefined &&
    (nonCachedBatchInputTokens > 0 ||
      batchOutputTokens > 0)
  ) {
    const normalBatchCost =
      tokenCost(
        nonCachedBatchInputTokens,
        model.inputPerMillion
      ) +
      tokenCost(
        batchOutputTokens,
        model.outputPerMillion
      );

    const actualBatchCost =
      tokenCost(
        nonCachedBatchInputTokens,
        model.batchInputPerMillion
      ) +
      tokenCost(
        batchOutputTokens,
        model.batchOutputPerMillion
      );

    batchSavings = Math.max(
      0,
      normalBatchCost - actualBatchCost
    );
  }

  const costAfterBatch = Math.max(
    0,
    costAfterCache - batchSavings
  );


  /* -----------------------------------------
     STEP 4 — METERLINE
  ----------------------------------------- */

  const costBeforeCapacity =
    costAfterBatch;

  let capacitySavings = 0;

  if (
    applyCapacityDiscount &&
    costBeforeCapacity > 0
  ) {
    capacitySavings =
      costBeforeCapacity *
      METERLINE_CAPACITY_DISCOUNT;
  }

  const totalCost = Math.max(
    0,
    costBeforeCapacity - capacitySavings
  );


  return {
    baseInputCost,
    baseOutputCost,

    cacheSavings,
    batchSavings,
    capacitySavings,

    routingSavings: 0,

    costAfterCache,
    costAfterBatch,

    costBeforeCapacity,

    totalCost,
  };
}


/* -----------------------------------------
   SCALE WORKLOAD
----------------------------------------- */

function scaleWorkload(
  workload: Workload,
  share: number
): Workload {
  return {
    ...workload,
    requestsPerMonth:
      workload.requestsPerMonth * share,
  };
}


/* -----------------------------------------
   ROUTING OPTIMIZATION
-----------------------------------------

   70% stays on current model.
   30% moves to recommended model.

   Both portions receive their own
   cache/batch calculations.

   Then they are combined.

   Meterline is applied ONCE to the
   combined cost.
----------------------------------------- */

function calculateRoutingOptimization(
  workload: Workload,
  currentModel: ModelPricing,
  recommendedModel: ModelPricing
): CostBreakdown {
  const routedShare =
    ROUTING_SHARE;

  const retainedShare =
    1 - routedShare;


  /* 70% retained */
  const retainedWorkload =
    scaleWorkload(
      workload,
      retainedShare
    );

  const retained =
    calculateModelCost(
      retainedWorkload,
      currentModel,
      false
    );


  /* 30% routed */
  const routedWorkload =
    scaleWorkload(
      workload,
      routedShare
    );

  const routed =
    calculateModelCost(
      routedWorkload,
      recommendedModel,
      false
    );


  /* Combine before Meterline */

  const baseInputCost =
    retained.baseInputCost +
    routed.baseInputCost;

  const baseOutputCost =
    retained.baseOutputCost +
    routed.baseOutputCost;

  const cacheSavings =
    retained.cacheSavings +
    routed.cacheSavings;

  const batchSavings =
    retained.batchSavings +
    routed.batchSavings;

  const costAfterCache =
    Math.max(
      0,
      retained.costAfterCache +
      routed.costAfterCache
    );

  const costAfterBatch =
    Math.max(
      0,
      retained.costAfterBatch +
      routed.costAfterBatch
    );


  /* -----------------------------------------
     ROUTING SAVINGS
  -----------------------------------------

     Compare routing against keeping the
     complete workload on the current model.

     No Meterline is included here because
     routing savings should represent only
     the model-routing benefit.
  */

  const allCurrent =
    calculateModelCost(
      workload,
      currentModel,
      false
    );

  const routingSavings =
    Math.max(
      0,
      allCurrent.costAfterBatch -
      costAfterBatch
    );


  /* -----------------------------------------
     METERLINE — ONCE
  ----------------------------------------- */

  const costBeforeCapacity =
    costAfterBatch;

  const capacitySavings =
    costBeforeCapacity *
    METERLINE_CAPACITY_DISCOUNT;

  const totalCost = Math.max(
    0,
    costBeforeCapacity -
    capacitySavings
  );


  return {
    baseInputCost,
    baseOutputCost,

    cacheSavings,
    batchSavings,
    capacitySavings,

    routingSavings,

    costAfterCache,
    costAfterBatch,

    costBeforeCapacity,

    totalCost,
  };
}


/* -----------------------------------------
   CURRENT WORKLOAD COST
----------------------------------------- */

export function calculateWorkloadCost(
  workload: Workload,
  model: ModelPricing
): CostBreakdown {
  return calculateModelCost(
    workload,
    model,
    false
  );
}


/* -----------------------------------------
   OPTIMIZATION
-----------------------------------------

   Compare:

   A. Full model replacement
   B. 30% routing

   Only ONE strategy is selected.
----------------------------------------- */

export function calculateOptimization(
  workload: Workload,
  currentModel: ModelPricing,
  recommendedModel: ModelPricing
): OptimizationResult {
  /* -----------------------------------------
     CURRENT COST
  ----------------------------------------- */

  const current =
    calculateModelCost(
      workload,
      currentModel,
      false
    );


  /* -----------------------------------------
     STRATEGY A
     FULL MODEL REPLACEMENT
  ----------------------------------------- */

  const modelReplacement =
    calculateModelCost(
      workload,
      recommendedModel,
      true
    );


  /* -----------------------------------------
     STRATEGY B
     ROUTING
  ----------------------------------------- */

  const routing =
    calculateRoutingOptimization(
      workload,
      currentModel,
      recommendedModel
    );


  /* -----------------------------------------
     CHOOSE THE CHEAPER STRATEGY
  ----------------------------------------- */

  const useRouting =
    routing.totalCost <
    modelReplacement.totalCost;

  const optimized =
    useRouting
      ? routing
      : modelReplacement;

  const optimizationStrategy:
    OptimizationStrategy =
      useRouting
        ? "routing"
        : "model-replacement";


  /* -----------------------------------------
     FINAL SAVINGS
  ----------------------------------------- */

  const savings =
    Math.max(
      0,
      current.totalCost -
      optimized.totalCost
    );

  const savingsPercentage =
    current.totalCost > 0
      ? (
          savings /
          current.totalCost
        ) * 100
      : 0;


  return {
    currentCost:
      current.totalCost,

    optimizedCost:
      optimized.totalCost,

    savings,

    savingsPercentage,

    currentModel,

    recommendedModel,

    optimizationStrategy,

    breakdown:
      optimized,
  };
}


/* -----------------------------------------
   TOTAL RESULTS
----------------------------------------- */

export function calculateTotalSavings(
  results: OptimizationResult[]
) {
  const currentMonthlySpend =
    results.reduce(
      (total, result) =>
        total + result.currentCost,
      0
    );

  const optimizedMonthlySpend =
    results.reduce(
      (total, result) =>
        total + result.optimizedCost,
      0
    );

  const monthlySavings =
    Math.max(
      0,
      currentMonthlySpend -
      optimizedMonthlySpend
    );

  const annualSavings =
    monthlySavings * 12;

  const savingsPercentage =
    currentMonthlySpend > 0
      ? (
          monthlySavings /
          currentMonthlySpend
        ) * 100
      : 0;

  return {
    currentMonthlySpend,
    optimizedMonthlySpend,
    monthlySavings,
    annualSavings,
    savingsPercentage,
  };
}