import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL || "http://localhost:5135";

export interface DemoLoginCredentials {
  email: string;
  password: string;
}

export const demoService = {
  async createDemo(): Promise<DemoLoginCredentials> {
    // Use a plain axios call (no CSRF header) since this is an anonymous endpoint
    const response = await axios.post(`${baseURL}/api/demo`);
    return response.data;
  },
};
