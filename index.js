import "dotenv/config";
import { Agent, run, tool } from "@openai/agents";
import { success, z } from "zod";
import axios from "axios";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

const weatherSchema = z.object({
  city: z.string().describe("name of the city"),
  degree_celsius: z.string().describe("temperature in degree celsius"),
  wind_speed: z.string().describe("wind speed"),
  humidity: z.string().describe("humidity percentage"),
  moisture: z.string().describe("moisture percentage"),
  feels_like: z.string().describe("feels like temperature"),
});

// about: here we make a tool that will get the weather of the asked location/city
const getWeatherTool = tool({
  name: "weather_getter",
  description:
    "You have to get the latest weather of the provided city in a precide way like the weather in degree celcius and wind speed, humidity, moisture, feels like etc",
  parameters: z.object({
    city: z.string().describe("name of the city"),
  }),

  execute: async function ({ city }) {
    const url = `http://wttr.in/${city.toLowerCase()}`;
    const response = await axios.get(url, { responseType: "text" });
    return `The weather in ${city} is ${response.data}`;
  },
});

//about: here we make a email tool that send the weather report to your email:-
/*
const emailTool = tool({
  name: "send_email",
  description:
    "You have to send the weather report to the provided email address add all the necessary details in the email body and subject",
  parameters: z.object({
    toEmail: z.string().describe("email address to"),
    subject: z.string().describe("The subject of the email"),
    body: z.string().describe("The body of the email"),
  }),
  execute: async function ({ toEmail, subject, body }) {
    try {
      const { data, error } = await resend.emails.send({
        from: "Weather Agent <onboarding@resend.dev>",
        to: toEmail,
        subject: subject,
        text: body,
      });

      if (error) {
        console.log("Error in sending email :- ", error);
        return {
          success: false,
          message: error.message,
        };
      }

      console.log("Email sent successfully with ID:", data);
      return {
        success: true,
        message: "Email sent successfully",
        emailId: data?.id,
      };
    } catch (error) {
      console.error("Email exception:", error);
      return {
        success: false,
        message: error.messgae,
      };
    }
  },
});
*/

//about: here we make a agent
const agent = new Agent({
  name: "friday", // agent name
  instructions:
    "You are an agent who is expert in telling the user the weather of the asked city",
  tools: [getWeatherTool],
  outputType: weatherSchema,
});

//about: here we run the agent for the specific query
async function main(query = "") {
  const respose = await run(agent, query);
  console.log(`Result :- `, respose.finalOutput);
}

main("what is the current weather in charkhi dadri");
