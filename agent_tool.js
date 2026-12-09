// agent for sending a email to you :-
import "dotenv/config"; // for getting the api key
import { Agent, run, tool } from "@openai/agents";
import { z } from "zod";
import axios from "axios";
import { Resend } from "resend"; // this package is used for sending the email to the provided email address

const resend = new Resend(process.env.RESEND_API_KEY); // here we get the api key from the .env file

//about: here we make a tool that will get the weather of the asked location/city
const weatherSchema = z.object({
  city: z.string().describe("name of the city"),
  degree_celsius: z.string().describe("temperature in degree celsius"),
  wind_speed: z.string().describe("wind speed"),
  humidity: z.string().describe("humidity percentage"),
  moisture: z.string().describe("moisture percentage"),
  feels_like: z.string().describe("feels like temperature"),
});

//About: here we make a agent that will send the data to your email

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

//about: tool for fetching the weather information from the internet :-
const getWeatherTool = tool({
  name: "weather_getter",

  //idea: this should be very precise according to your need
  description:
    "You have to get the latest weather of the provided city in a precide way like the weather in degree celcius and wind speed, humidity, moisture, feels like etc",
  parameters: z.object({
    city: z.string().describe("name of the city"),
  }),

  //about: here the main thing happen :-

  execute: async function ({ city }) {
    const url = `http://wttr.in/${city.toLowerCase()}`;
    const response = await axios.get(url, { responseType: "text" });
    return `The weather in ${city} is ${response.data}`;
  },
});

const agent = new Agent({
  name: "friday",
  instructions:
    "you are an agent that will help in getting the weather information and send that information to the provided email",
  tools: [getWeatherTool, emailTool],
  outputType: weatherSchema,
});

async function main(query = "") {
  const result = await run(agent, query);
  console.log(result.finalOutput);
}

main(
  "what is the current weather in bhiwani and charkhi dadri send it to me on aadityagoel.dev@gmail.com",
);
