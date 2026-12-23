import { Card, CardContent, CardHeader, CardTitle } from "@repo/ui";
import { createFileRoute } from "@tanstack/react-router";
import { createLogger } from "logger";
import { createApiClient } from "../../../api/src/utils/api-client";

const apiClient = createApiClient(import.meta.env.VITE_API_URL);
const logger = createLogger({ prefix: "Platform" });

export const Route = createFileRoute("/")({
  component: Home,
  loader: async () => {
    logger.info("Fetching notes in platform loader...");
    try {
      const res = await apiClient.notes.$get();
      const data = await res.json();
      logger.info("Notes fetched successfully", data);
      return data;
    } catch (err) {
      logger.error("Failed to fetch notes", err);
      return [];
    }
  },
});

function Home() {
  const notes = Route.useLoaderData();
  return (
    <div className="p-8 font-sans">
      <h1 className="text-4xl font-bold text-slate-800">Platform App</h1>
      <p className="mt-2 text-slate-600">React + Vite + TanStack Router (File-based Routing)</p>

      <div className="mt-6">
        <h2 className="text-2xl font-semibold mb-4">Notes List</h2>
        <div className="space-y-3">
          {notes?.map((note: { id: number; title: string; content: string }) => (
            <Card key={note.id}>
              <CardHeader>
                <CardTitle>{note.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-sm">{note.content}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
