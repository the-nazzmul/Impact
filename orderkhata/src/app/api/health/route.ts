import { jsonOk } from "@/lib/api";

export async function GET() {
  return jsonOk({
    status: "ok",
    service: "orderkhata",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
}
