import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import OpenAI from "openai";
import fs from "fs";
import path from "path";
import { createClient } from "@supabase/supabase-js";

import {
  VALID_TASKS,
  VALID_QUALITY,
  validateWorkloadOutput,
} from "../src/utils/workloadValidation";

import {
  MODEL_PRICING,
} from "../src/data/pricing";

dotenv.config();


/* -----------------------------------------
   SUPABASE
----------------------------------------- */

console.log(
  "SUPABASE URL USED BY SERVER:",
  process.env.SUPABASE_URL
);

console.log(
  "SUPABASE KEY TYPE:",
  process.env.SUPABASE_SERVICE_ROLE_KEY?.slice(0, 12)
);

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);




/* -----------------------------------------
   APP
----------------------------------------- */

const app = express();

const PORT = Number(process.env.PORT) || 3001;

const FRONTEND_URL =
  process.env.FRONTEND_URL ||
  "http://localhost:5173";


/* -----------------------------------------
   OPENAI
----------------------------------------- */

const openaiApiKey =
  process.env.OPENAI_API_KEY;

const openai = openaiApiKey
  ? new OpenAI({
      apiKey: openaiApiKey,
    })
  : null;


/* -----------------------------------------
   CORS
----------------------------------------- */

app.use(
  cors({
    origin: FRONTEND_URL,
  })
);


/* -----------------------------------------
   JSON BODY LIMIT
----------------------------------------- */

app.use(
  express.json({
    limit: "50kb",
  })
);


/* -----------------------------------------
   VALID VALUES
----------------------------------------- */

const VALID_SPEND_BANDS = [
  "under-50",
  "50-250",
  "250-1000",
  "1000-5000",
  "5000-plus",
];


/* -----------------------------------------
   AI USAGE STORAGE
----------------------------------------- */

const DATA_DIRECTORY = path.join(
  process.cwd(),
  "server",
  "data"
);

const AI_USAGE_FILE = path.join(
  DATA_DIRECTORY,
  "ai-usage.json"
);


function ensureStorage() {
  if (!fs.existsSync(DATA_DIRECTORY)) {
    fs.mkdirSync(DATA_DIRECTORY, {
      recursive: true,
    });
  }

  if (!fs.existsSync(AI_USAGE_FILE)) {
    fs.writeFileSync(
      AI_USAGE_FILE,
      "[]",
      "utf-8"
    );
  }
}


/* -----------------------------------------
   AI USAGE STORAGE
----------------------------------------- */

type AIUsageEntry = {
  date: string;
  estimatedCost: number;
};


function readAIUsage(): AIUsageEntry[] {
  ensureStorage();

  try {
    const file =
      fs.readFileSync(
        AI_USAGE_FILE,
        "utf-8"
      );

    const parsed =
      JSON.parse(file);

    return Array.isArray(parsed)
      ? parsed
      : [];
  } catch {
    return [];
  }
}


function writeAIUsage(
  usage: AIUsageEntry[]
) {
  ensureStorage();

  fs.writeFileSync(
    AI_USAGE_FILE,
    JSON.stringify(
      usage,
      null,
      2
    ),
    "utf-8"
  );
}


/* -----------------------------------------
   DATE HELPERS
----------------------------------------- */

function getTodayKey() {
  return new Date()
    .toISOString()
    .slice(0, 10);
}


/* -----------------------------------------
   RATE LIMITING
----------------------------------------- */

type RateLimitEntry = {
  count: number;
  firstRequest: number;
};


const saveReportRateLimit =
  new Map<
    string,
    RateLimitEntry
  >();


const analyzeRateLimit =
  new Map<
    string,
    RateLimitEntry
  >();


const RATE_LIMIT_WINDOW =
  15 * 60 * 1000;


const SAVE_REPORT_RATE_LIMIT_MAX =
  5;


const ANALYZE_RATE_LIMIT_MAX =
  10;


function isRateLimited(
  map: Map<
    string,
    RateLimitEntry
  >,
  key: string,
  maxRequests: number
): boolean {

  const now =
    Date.now();

  const existing =
    map.get(key);


  if (!existing) {

    map.set(
      key,
      {
        count: 1,
        firstRequest: now,
      }
    );

    return false;
  }


  const elapsed =
    now -
    existing.firstRequest;


  if (
    elapsed >
    RATE_LIMIT_WINDOW
  ) {

    map.set(
      key,
      {
        count: 1,
        firstRequest: now,
      }
    );

    return false;
  }


  if (
    existing.count >=
    maxRequests
  ) {
    return true;
  }


  existing.count += 1;

  return false;
}


/* -----------------------------------------
   DAILY LEAD CAP
----------------------------------------- */

const DAILY_LEAD_LIMIT =
  100;


/* -----------------------------------------
   DAILY AI SPEND CAP
-----------------------------------------

   Default cap:
   $5 per day.

   You can change it in .env:

   OPENAI_DAILY_SPEND_CAP_USD=5
----------------------------------------- */

const DAILY_AI_SPEND_CAP =
  Number(
    process.env.OPENAI_DAILY_SPEND_CAP_USD ||
      "5"
  );


function getTodayAIUsage() {

  const usage =
    readAIUsage();

  const today =
    getTodayKey();

  return usage
    .filter(
      (entry) =>
        entry.date === today
    )
    .reduce(
      (
        total,
        entry
      ) =>
        total +
        entry.estimatedCost,
      0
    );
}


function addAIUsage(
  estimatedCost: number
) {

  const usage =
    readAIUsage();

  const today =
    getTodayKey();

  usage.push({
    date: today,
    estimatedCost,
  });

  /*
    Keep only the most recent
    1000 records so the file
    doesn't grow forever.
  */

  const trimmed =
    usage.slice(-1000);

  writeAIUsage(
    trimmed
  );
}


/* -----------------------------------------
   ESTIMATE OPENAI REQUEST COST
----------------------------------------- */

function estimateAIRequestCost(
  model: string,
  inputTokens: number,
  outputTokens: number
) {

  /*
    First try to find the model in
    MODEL_PRICING.

    If the intake model isn't present
    in the application pricing table,
    use environment fallback prices.

    This protects the daily AI budget
    even when the intake model differs
    from customer-facing models.
  */

  const pricing =
    MODEL_PRICING.find(
      (item) =>
        item.id === model ||
        item.name === model
    );


  const inputPrice =
    pricing?.inputPerMillion ??
    Number(
      process.env.OPENAI_INTAKE_INPUT_PRICE_PER_MILLION ||
        "0"
    );


  const outputPrice =
    pricing?.outputPerMillion ??
    Number(
      process.env.OPENAI_INTAKE_OUTPUT_PRICE_PER_MILLION ||
        "0"
    );


  return (
    (inputTokens / 1_000_000) *
      inputPrice +
    (outputTokens / 1_000_000) *
      outputPrice
  );
}


/* -----------------------------------------
   TRANSACTIONAL EMAIL
-----------------------------------------

   Uses Resend HTTP API.

   Required .env values:

   RESEND_API_KEY=...
   EMAIL_FROM=...
----------------------------------------- */

async function sendReportEmail({
  email,
  reportId,
  monthlySavings,
}: {
  email: string;
  reportId: string;
  monthlySavings: number;
}) {

  const resendApiKey =
    process.env.RESEND_API_KEY;

  const emailFrom =
    process.env.EMAIL_FROM;

  if (
    !resendApiKey ||
    !emailFrom
  ) {

    console.warn(
      "Transactional email is not configured. Set RESEND_API_KEY and EMAIL_FROM in .env."
    );

    return {
      sent: false,
      configured: false,
    };
  }


  const reportUrl =
    `${FRONTEND_URL}/report/${reportId}`;


  const savingsText =
    monthlySavings >= 1000
      ? `
        <p>
          Your analysis found more than
          $1,000/month in potential savings.
          This is a strong candidate for a
          deeper optimization review.
        </p>
      `
      : monthlySavings < 50
      ? `
        <p>
          Your current setup is already
          relatively efficient. The potential
          savings are modest, so major model
          changes may not be worth the added
          complexity.
        </p>
      `
      : `
        <p>
          Your analysis identified meaningful
          opportunities to reduce your AI spend.
        </p>
      `;


  const html = `
    <!DOCTYPE html>

    <html>

      <body
        style="
          margin:0;
          padding:0;
          background:#090a0f;
          color:#e4e2eb;
          font-family:Arial,Helvetica,sans-serif;
        "
      >

        <div
          style="
            max-width:620px;
            margin:0 auto;
            padding:48px 28px;
          "
        >

          <p
            style="
              margin:0 0 12px;
              color:#8b6cff;
              font-size:11px;
              font-weight:700;
              letter-spacing:2px;
            "
          >
            MODELENS
          </p>


          <h1
            style="
              margin:0 0 18px;
              font-size:32px;
              line-height:1.15;
              font-weight:500;
              color:#f0eef5;
            "
          >
            Your AI spend analysis
            is ready.
          </h1>


          <p
            style="
              margin:0 0 24px;
              color:#a6a6ae;
              font-size:15px;
              line-height:1.7;
            "
          >
            Your MODELENS optimization report
            has been saved successfully.
          </p>


          <div
            style="
              margin:24px 0;
              padding:22px;
              background:#11121a;
              border:1px solid #272833;
              border-radius:12px;
            "
          >

            <p
              style="
                margin:0 0 8px;
                color:#777783;
                font-size:10px;
                letter-spacing:1.5px;
              "
            >
              POTENTIAL MONTHLY SAVINGS
            </p>


            <strong
              style="
                color:#f0eef5;
                font-size:30px;
                font-weight:500;
              "
            >
              $${monthlySavings.toFixed(2)}
            </strong>

          </div>


          ${savingsText}


          <a
            href="${reportUrl}"
            style="
              display:inline-block;
              margin:12px 0 28px;
              padding:13px 20px;
              background:#8b6cff;
              color:#ffffff;
              text-decoration:none;
              border-radius:8px;
              font-size:13px;
              font-weight:600;
            "
          >
            View your public report →
          </a>


          <p
            style="
              margin:0;
              color:#656570;
              font-size:11px;
              line-height:1.6;
            "
          >
            This report link does not expose
            your email address or company details.
          </p>


          <div
            style="
              margin-top:42px;
              padding-top:20px;
              border-top:1px solid #20212a;
            "
          >

            <p
              style="
                margin:0;
                color:#555660;
                font-size:10px;
                line-height:1.6;
              "
            >
              MODELENS — See what's costing
              your AI.
            </p>

          </div>

        </div>

      </body>

    </html>
  `;


  const response =
    await fetch(
      "https://api.resend.com/emails",
      {
        method: "POST",

        headers: {
          Authorization:
            `Bearer ${resendApiKey}`,

          "Content-Type":
            "application/json",
        },

        body: JSON.stringify({
          from: emailFrom,

          to: [email],

          subject:
            "Your MODELENS AI spend analysis",

          html,
        }),
      }
    );


  if (!response.ok) {

    const errorText =
      await response.text();

    console.error(
      "Resend email error:",
      errorText
    );

    throw new Error(
      "Unable to send the report email."
    );
  }


  return {
    sent: true,
    configured: true,
  };
}


/* -----------------------------------------
   AI INTAKE
----------------------------------------- */

app.post(
  "/api/analyze-workload",
  async (req, res) => {

    try {

      const ip =
        req.ip ||
        req.socket.remoteAddress ||
        "unknown";


      /* -----------------------------------------
         RATE LIMIT
      ----------------------------------------- */

      if (
        isRateLimited(
          analyzeRateLimit,
          ip,
          ANALYZE_RATE_LIMIT_MAX
        )
      ) {

        return res.status(429).json({
          error:
            "Too many AI analysis requests. Please try again later.",
        });
      }


      /* -----------------------------------------
         OPENAI CONFIG CHECK
      ----------------------------------------- */

      if (!openai) {

        return res.status(503).json({
          error:
            "AI intake is currently unavailable. Please use manual entry instead.",
        });
      }


      const description =
        req.body?.description;


      /* -----------------------------------------
         INPUT VALIDATION
      ----------------------------------------- */

      if (
        typeof description !==
        "string"
      ) {

        return res.status(400).json({
          error:
            "Workload description is required.",
        });
      }


      const cleaned =
        description.trim();


      if (!cleaned) {

        return res.status(400).json({
          error:
            "Please describe your AI workload.",
        });
      }


      if (
        cleaned.length > 5000
      ) {

        return res.status(400).json({
          error:
            "Workload description is too long.",
        });
      }


      /* -----------------------------------------
         DAILY AI SPEND CHECK
      ----------------------------------------- */

      const currentAIUsage =
        getTodayAIUsage();


      if (
        currentAIUsage >=
        DAILY_AI_SPEND_CAP
      ) {

        return res.status(429).json({
          error:
            "Today's AI analysis budget has been reached. Please use manual entry or try again tomorrow.",
        });
      }


      /* -----------------------------------------
         OPENAI REQUEST
      ----------------------------------------- */

      const model =
        process.env.OPENAI_MODEL ||
        "gpt-6.1-terra";


      const response =
        await openai.responses.create({

          model,

          instructions: `
You are the workload intake assistant
for MODELENS, an LLM cost optimization
application.

Your only job is to convert a user's
natural-language description of their
AI workload into structured workload data.

Do not calculate costs.
Do not recommend models.
Do not recommend providers.
Do not invent precise values when the
user did not provide enough information.

Allowed task types:
- chat
- classification
- summarisation
- code
- rag
- agentic

Allowed quality requirements:
- frontier
- good-enough
- cheapest

Provider must be one of:
- openai
- anthropic
- google
- mistral
- deepseek
- together

If the provider or model is unclear,
return an empty string.

Numeric fields must be numbers.

Use these defaults only when the user
does not provide the value:

requestsPerMonth: 0
inputTokens: 0
outputTokens: 0
repeatedPrefixShare: 0
batchWaitShare: 0

For quality:
If the user clearly says they need the
best/highest quality, use "frontier".
If they say quality can be slightly lower,
use "good-enough".
If they explicitly prioritize lowest cost,
use "cheapest".
Otherwise use "good-enough".

Return only the requested JSON structure.
`,

          input: cleaned,

          text: {
            format: {
              type: "json_schema",

              name:
                "modelens_workload",

              strict: true,

              schema: {
                type: "object",

                properties: {

                  provider: {
                    type: "string",
                  },

                  model: {
                    type: "string",
                  },

                  requestsPerMonth: {
                    type: "number",
                  },

                  inputTokens: {
                    type: "number",
                  },

                  outputTokens: {
                    type: "number",
                  },

                  taskType: {
                    type: "string",
                    enum: [
                      ...VALID_TASKS,
                    ],
                  },

                  qualityRequirement: {
                    type: "string",
                    enum: [
                      ...VALID_QUALITY,
                    ],
                  },

                  repeatedPrefixShare: {
                    type: "number",
                  },

                  batchWaitShare: {
                    type: "number",
                  },

                  inferredFields: {
                    type: "array",

                    items: {
                      type: "string",
                    },
                  },

                },

                required: [
                  "provider",
                  "model",
                  "requestsPerMonth",
                  "inputTokens",
                  "outputTokens",
                  "taskType",
                  "qualityRequirement",
                  "repeatedPrefixShare",
                  "batchWaitShare",
                  "inferredFields",
                ],

                additionalProperties: false,
              },
            },
          },
        });


      /* -----------------------------------------
         RECORD ACTUAL AI USAGE
      ----------------------------------------- */

      const usage =
        response.usage;


      const inputTokens =
        Number(
          usage?.input_tokens ||
          0
        );


      const outputTokens =
        Number(
          usage?.output_tokens ||
          0
        );


      const estimatedCost =
        estimateAIRequestCost(
          model,
          inputTokens,
          outputTokens
        );


      addAIUsage(
        estimatedCost
      );


      /* -----------------------------------------
         READ AI OUTPUT
      ----------------------------------------- */

      const raw =
        response.output_text;


      if (!raw) {

        return res.status(502).json({
          error:
            "The AI returned an empty response.",
        });
      }


      /* -----------------------------------------
         PARSE AI JSON
      ----------------------------------------- */

      let parsed: unknown;


      try {

        parsed =
          JSON.parse(raw);

      } catch {

        return res.status(502).json({
          error:
            "The AI returned invalid structured data.",
        });
      }


      /* -----------------------------------------
         VALIDATE AI OUTPUT
      ----------------------------------------- */

      const validation =
        validateWorkloadOutput(
          parsed
        );


      if (!validation.valid) {

        console.error(
          "AI validation error:",
          validation.error
        );

        return res.status(422).json({
          error:
            validation.error,
        });
      }


      /* -----------------------------------------
         VALIDATED WORKLOAD
      ----------------------------------------- */

      return res.json({

        success: true,

        workload:
          validation.workload,

      });

    } catch (error) {

      console.error(
        "AI intake error:",
        error
      );

      return res.status(500).json({
        error:
          "AI analysis failed. Please use manual entry instead.",
      });
    }
  }
);


/* -----------------------------------------
   SAVE REPORT
----------------------------------------- */

app.post(
  "/api/save-report",
  async (req, res) => {

    try {

      const {
        email,
        company,
        role,
        spendBand,
        report,
      } = req.body;


      const ip =
        req.ip ||
        req.socket.remoteAddress ||
        "unknown";


      const rateLimitKey =
        `${ip}:${String(
          email || ""
        ).toLowerCase()}`;


      /* -----------------------------------------
         RATE LIMIT
      ----------------------------------------- */

      if (
        isRateLimited(
          saveReportRateLimit,
          rateLimitKey,
          SAVE_REPORT_RATE_LIMIT_MAX
        )
      ) {

        return res.status(429).json({
          error:
            "Too many requests. Please try again later.",
        });
      }


      /* -----------------------------------------
         EMAIL
      ----------------------------------------- */

      if (
        typeof email !== "string"
      ) {

        return res.status(400).json({
          error:
            "Email address is required.",
        });
      }


      const cleanEmail =
        email.trim().toLowerCase();


      if (!cleanEmail) {

        return res.status(400).json({
          error:
            "Email address is required.",
        });
      }


      if (
        cleanEmail.length > 254
      ) {

        return res.status(400).json({
          error:
            "Email address is too long.",
        });
      }


      const emailPattern =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


      if (
        !emailPattern.test(
          cleanEmail
        )
      ) {

        return res.status(400).json({
          error:
            "Please enter a valid email address.",
        });
      }


      /* -----------------------------------------
         OPTIONAL LEAD FIELDS
      ----------------------------------------- */

      const cleanCompany =
        typeof company === "string"
          ? company.trim()
          : "";


      const cleanRole =
        typeof role === "string"
          ? role.trim()
          : "";


      if (
        cleanCompany.length > 100
      ) {

        return res.status(400).json({
          error:
            "Company name is too long.",
        });
      }


      if (
        cleanRole.length > 100
      ) {

        return res.status(400).json({
          error:
            "Role is too long.",
        });
      }


      /* -----------------------------------------
         SPEND BAND
      ----------------------------------------- */

      if (
        typeof spendBand !==
          "string" ||
        !VALID_SPEND_BANDS.includes(
          spendBand
        )
      ) {

        return res.status(400).json({
          error:
            "Please select your monthly AI spend.",
        });
      }


      /* -----------------------------------------
         REPORT
      ----------------------------------------- */

      if (
        !report ||
        typeof report !== "object"
      ) {

        return res.status(400).json({
          error:
            "Report data is required.",
        });
      }


      const reportString =
        JSON.stringify(
          report
        );


      if (
        reportString.length >
        30000
      ) {

        return res.status(400).json({
          error:
            "Report data is too large.",
        });
      }


      /* -----------------------------------------
         DAILY LEAD LIMIT — SUPABASE
      ----------------------------------------- */

      const todayStart =
        `${getTodayKey()}T00:00:00.000Z`;


      const {
        count: todayLeadCount,
        error: countError,
      } =
        await supabase
          .from("leads")
          .select("id", {
            count: "exact",
            head: true,
          })
          .gte(
            "created_at",
            todayStart
          );


      if (countError) {

        console.error(
          "Supabase lead count error:",
          countError
        );

        return res.status(500).json({
          error:
            "Unable to check today's report limit.",
        });
      }


      if (
        (todayLeadCount || 0) >=
        DAILY_LEAD_LIMIT
      ) {

        return res.status(429).json({
          error:
            "Today's report limit has been reached. Please try again tomorrow.",
        });
      }


      /* -----------------------------------------
         CREATE LEAD
      ----------------------------------------- */

      const leadId =
        `lead_${Date.now()}_${Math.random()
          .toString(36)
          .slice(2, 8)}`;


      const createdAt =
        new Date().toISOString();


      /* -----------------------------------------
         SAVE REPORT TO SUPABASE
      ----------------------------------------- */

     const {
  data: insertedLead,
  error: insertError,
} =
  await supabase
    .from("leads")
    .insert({
      id: leadId,

      created_at:
        createdAt,

      email:
        cleanEmail,

      company:
        cleanCompany || null,

      role:
        cleanRole || null,

      spend_band:
        spendBand,

      report,
    })
    .select("id, created_at, email")
    .single();

console.log(
  "SUPABASE INSERT RESULT:",
  insertedLead
);

console.log(
  "SUPABASE INSERT ERROR:",
  insertError
);


      if (insertError) {

        console.error(
          "Supabase lead insert error:",
          insertError
        );

        return res.status(500).json({
          error:
            "Unable to save your report right now.",
        });
      }


      console.log(
        `Report saved to Supabase for ${cleanEmail}`
      );


      /* -----------------------------------------
         EXTRACT SAVINGS
      ----------------------------------------- */

      const monthlySavings =
        Number(
          report?.totals
            ?.monthlySavings ||
          0
        );


      /* -----------------------------------------
         SEND TRANSACTIONAL EMAIL
      ----------------------------------------- */

      try {

        const emailResult =
          await sendReportEmail({
            email:
              cleanEmail,

            reportId:
              leadId,

            monthlySavings,
          });


        console.log(
          emailResult.sent
            ? `Report email sent to ${cleanEmail}`
            : "Report saved; transactional email is not configured."
        );

      } catch (emailError) {

        /*
          The report is already safely saved.

          We don't delete a user's report just
          because an email provider temporarily
          failed.
        */

        console.error(
          "Transactional email failed:",
          emailError
        );

      }


      /* -----------------------------------------
         HIGH-SAVINGS FLAG
      ----------------------------------------- */

      const highSavings =
        monthlySavings >=
        1000;


      /* -----------------------------------------
         RESPONSE
      ----------------------------------------- */

      return res.status(201).json({

        success: true,

        message:
          "Your report has been saved successfully.",

        reportId:
          leadId,

        highSavings,

        monthlySavings,

      });

    } catch (error) {

      console.error(
        "Save report error:",
        error
      );

      return res.status(500).json({
        error:
          "Unable to save your report right now.",
      });
    }
  }
);


/* -----------------------------------------
   PUBLIC REPORT
----------------------------------------- */

app.get(
  "/api/report/:reportId",
  async (req, res) => {

    try {

      const {
        reportId,
      } = req.params;


      if (!reportId) {

        return res.status(400).json({
          error:
            "Report ID is required.",
        });
      }


      /* -----------------------------------------
         FIND REPORT IN SUPABASE
      ----------------------------------------- */

      const {
        data: lead,
        error: reportError,
      } =
        await supabase
          .from("leads")
          .select(
            "id, created_at, report"
          )
          .eq(
            "id",
            reportId
          )
          .maybeSingle();


      if (reportError) {

        console.error(
          "Supabase public report error:",
          reportError
        );

        return res.status(500).json({
          error:
            "Unable to load report.",
        });
      }


      if (!lead) {

        return res.status(404).json({
          error:
            "Report not found.",
        });
      }


      /*
        IMPORTANT:

        Email
        Company
        Role
        Spend band

        are intentionally NOT returned.

        The public report therefore does
        not expose lead information.
      */

      return res.json({

        success: true,

        report: {

          id:
            lead.id,

          createdAt:
            lead.created_at,

          report:
            lead.report,

        },

      });

    } catch (error) {

      console.error(
        "Public report error:",
        error
      );

      return res.status(500).json({
        error:
          "Unable to load report.",
      });
    }
  }
);


/* -----------------------------------------
   HEALTH CHECK
----------------------------------------- */

app.get(
  "/api/health",
  (_req, res) => {

    res.json({
      status: "ok",
    });

  }
);


/* -----------------------------------------
   START SERVER
----------------------------------------- */

app.listen(
  PORT,
  () => {

    console.log(
      `MODELENS API running on http://localhost:${PORT}`
    );

    console.log(
      `Frontend allowed origin: ${FRONTEND_URL}`
    );

    console.log(
      `Daily AI spend cap: $${DAILY_AI_SPEND_CAP}`
    );

  }
);