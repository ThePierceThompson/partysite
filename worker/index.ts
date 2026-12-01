import app from "vinext/server/fetch-handler";
import { retryInquiryEmails } from "../lib/inquiry-email";

export default {
  ...app,
  async scheduled(_controller: ScheduledController, env: Cloudflare.Env) {
    await retryInquiryEmails(env);
  },
};
