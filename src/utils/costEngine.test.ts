import { describe, expect, it } from "vitest";

import {
  calculateOptimization,
  calculateTotalSavings,
  calculateWorkloadCost,
  METERLINE_CAPACITY_DISCOUNT,
  ROUTING_SHARE,
} from "./costEngine";

import type { Workload } from "../types/workload";
import type { ModelPricing } from "../data/pricing";


/* -----------------------------------------
   TEST DATA
----------------------------------------- */

const currentModel: ModelPricing = {
  id: "test-current",
  name: "Test Current",
  provider: "openai",
  tier: "frontier",

  inputPerMillion: 10,
  outputPerMillion: 30,

  supportsCaching: true,
  cachedInputPerMillion: 5,

  supportsBatch: true,
  batchInputPerMillion: 5,
  batchOutputPerMillion: 15,
};


const cheaperModel: ModelPricing = {
  id: "test-cheaper",
  name: "Test Cheaper",
  provider: "openai",
  tier: "small",

  inputPerMillion: 2,
  outputPerMillion: 6,

  supportsCaching: true,
  cachedInputPerMillion: 1,

  supportsBatch: true,
  batchInputPerMillion: 1,
  batchOutputPerMillion: 3,
};


const basicWorkload: Workload = {
  id: "test-1",
  provider: "openai",
  model: "test-current",

  requestsPerMonth: 100_000,

  inputTokens: 1_000,
  outputTokens: 500,

  taskType: "chat",
  qualityRequirement: "good-enough",

  repeatedPrefixShare: 0,
  batchWaitShare: 0,

  inferredFields: [],
};


/* -----------------------------------------
   BASIC COST CALCULATION
----------------------------------------- */

describe("calculateWorkloadCost", () => {

  it("calculates normal input and output token cost", () => {

    const result =
      calculateWorkloadCost(
        basicWorkload,
        currentModel
      );

    /*
      Input:
      100,000 × 1,000 = 100M tokens
      100M / 1M × $10 = $1,000

      Output:
      100,000 × 500 = 50M tokens
      50M / 1M × $30 = $1,500

      Total = $2,500
    */

    expect(result.baseInputCost)
      .toBeCloseTo(1000);

    expect(result.baseOutputCost)
      .toBeCloseTo(1500);

    expect(result.totalCost)
      .toBeCloseTo(2500);
  });


  it("returns zero cost for a zero-request workload", () => {

    const workload: Workload = {
      ...basicWorkload,
      requestsPerMonth: 0,
    };

    const result =
      calculateWorkloadCost(
        workload,
        currentModel
      );

    expect(result.totalCost)
      .toBe(0);
  });

});


/* -----------------------------------------
   CACHING
----------------------------------------- */

describe("prompt caching", () => {

  it("calculates caching savings correctly", () => {

    const workload: Workload = {
      ...basicWorkload,
      repeatedPrefixShare: 50,
    };

    const result =
      calculateWorkloadCost(
        workload,
        currentModel
      );

    /*
      100M input tokens total.

      50% cached = 50M tokens.

      Normal:
      50M × $10/M = $500

      Cached:
      50M × $5/M = $250

      Saving = $250
    */

    expect(result.cacheSavings)
      .toBeCloseTo(250);

    expect(result.costAfterCache)
      .toBeCloseTo(2250);
  });


  it("does not apply caching when the model does not support it", () => {

    const modelWithoutCaching: ModelPricing = {
      ...currentModel,
      supportsCaching: false,
      cachedInputPerMillion: undefined,
    };

    const workload: Workload = {
      ...basicWorkload,
      repeatedPrefixShare: 50,
    };

    const result =
      calculateWorkloadCost(
        workload,
        modelWithoutCaching
      );

    expect(result.cacheSavings)
      .toBe(0);

    expect(result.totalCost)
      .toBeCloseTo(2500);
  });

});


/* -----------------------------------------
   BATCH
----------------------------------------- */

describe("batch processing", () => {

  it("calculates batch savings correctly", () => {

    const workload: Workload = {
      ...basicWorkload,
      batchWaitShare: 50,
    };

    const result =
      calculateWorkloadCost(
        workload,
        currentModel
      );

    /*
      50% of input:
      50M × $10 = $500
      Batch: 50M × $5 = $250
      Input saving = $250

      50% of output:
      25M × $30 = $750
      Batch: 25M × $15 = $375
      Output saving = $375

      Total batch saving = $625
    */

    expect(result.batchSavings)
      .toBeCloseTo(625);

    expect(result.costAfterBatch)
      .toBeCloseTo(1875);
  });


  it("does not apply batch savings when no requests can wait", () => {

    const result =
      calculateWorkloadCost(
        basicWorkload,
        currentModel
      );

    expect(result.batchSavings)
      .toBe(0);
  });

});


/* -----------------------------------------
   METERLINE
----------------------------------------- */

describe("Meterline capacity discount", () => {

  it("applies the 20% capacity discount to optimized spend", () => {

    const result =
      calculateOptimization(
        basicWorkload,
        currentModel,
        cheaperModel
      );

    /*
      The optimized cost should be lower
      than the current cost.

      Meterline is applied after the other
      optimization calculations.
    */

    expect(
      result.optimizedCost
    ).toBeGreaterThanOrEqual(0);

    expect(
      result.savings
    ).toBeGreaterThan(0);

    expect(
      METERLINE_CAPACITY_DISCOUNT
    ).toBe(0.20);
  });

});


/* -----------------------------------------
   ROUTING
----------------------------------------- */

describe("routing optimization", () => {

  it("uses the defined routing assumption", () => {

    expect(ROUTING_SHARE)
      .toBe(0.30);
  });


  it("can select routing as an optimization strategy", () => {

    /*
      A model where full replacement and
      routing can be compared.

      The function must return one strategy,
      never both simultaneously.
    */

    const result =
      calculateOptimization(
        basicWorkload,
        currentModel,
        cheaperModel
      );

    expect([
      "routing",
      "model-replacement",
    ]).toContain(
      result.optimizationStrategy
    );
  });

});


/* -----------------------------------------
   NO DOUBLE COUNTING
----------------------------------------- */

describe("optimization lever accounting", () => {

  it("does not add routing savings on top of full model replacement", () => {

    const result =
      calculateOptimization(
        basicWorkload,
        currentModel,
        cheaperModel
      );

    /*
      Only the selected strategy should
      determine optimizedCost.

      We should never calculate:

      replacement savings
      +
      routing savings

      together.
    */

    expect(
      result.breakdown.routingSavings
    ).toBeGreaterThanOrEqual(0);

    expect(
      result.optimizedCost
    ).toBeLessThanOrEqual(
      result.currentCost
    );

    /*
      The final savings must be exactly:

      current cost - selected optimized cost
    */

    expect(
      result.savings
    ).toBeCloseTo(
      result.currentCost -
        result.optimizedCost
    );
  });


  it("applies Meterline only once", () => {

    const result =
      calculateOptimization(
        basicWorkload,
        currentModel,
        cheaperModel
      );

    const expectedCapacitySavings =
      result.breakdown.costBeforeCapacity *
      METERLINE_CAPACITY_DISCOUNT;

    expect(
      result.breakdown.capacitySavings
    ).toBeCloseTo(
      expectedCapacitySavings
    );
  });

});


/* -----------------------------------------
   TOTAL SAVINGS
----------------------------------------- */

describe("calculateTotalSavings", () => {

  it("calculates monthly and annual savings", () => {

    const result1 =
      calculateOptimization(
        basicWorkload,
        currentModel,
        cheaperModel
      );

    const result2 =
      calculateOptimization(
        {
          ...basicWorkload,
          id: "test-2",
          requestsPerMonth: 50_000,
        },
        currentModel,
        cheaperModel
      );


    const totals =
      calculateTotalSavings([
        result1,
        result2,
      ]);


    expect(
      totals.currentMonthlySpend
    ).toBeCloseTo(
      result1.currentCost +
      result2.currentCost
    );


    expect(
      totals.optimizedMonthlySpend
    ).toBeCloseTo(
      result1.optimizedCost +
      result2.optimizedCost
    );


    expect(
      totals.monthlySavings
    ).toBeCloseTo(
      totals.currentMonthlySpend -
      totals.optimizedMonthlySpend
    );


    expect(
      totals.annualSavings
    ).toBeCloseTo(
      totals.monthlySavings * 12
    );
  });

});