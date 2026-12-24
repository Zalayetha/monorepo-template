import { Button, Card, CardContent, CardHeader, CardTitle } from "@repo/ui";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { createLogger } from "logger";
import { createApiClient } from "../../../api/src/utils/api-client";
import { authClient } from "../lib/auth-client";

const apiClient = createApiClient(import.meta.env.VITE_API_URL);
const logger = createLogger({ prefix: "Platform" });

export const Route = createFileRoute("/")({
  beforeLoad: async () => {
    const { data } = await authClient.getSession();
    if (!data?.user) {
      throw redirect({ to: "/login" });
    }
    return { user: data.user };
  },
  component: Home,
  loader: async () => {
    logger.info("Fetching notes in platform loader...");
    try {
      const res = await apiClient.notes.$get();
      if (!res.ok) {
        logger.warn("Failed to fetch notes", res.status);
        return [];
      }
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
  const navigate = useNavigate();
  const { user } = Route.useRouteContext();
  const notes = Route.useLoaderData();

  async function handleSignOut() {
    await authClient.signOut();
    await navigate({ to: "/login" });
  }

  return (
    <div className="p-8 font-sans">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold text-slate-800">Platform App</h1>
          <p className="mt-2 text-slate-600">React + Vite + TanStack Router (File-based Routing)</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-muted-foreground text-sm">{user.email}</span>
          <Button variant="outline" size="sm" onClick={handleSignOut}>
            Sign out
          </Button>
        </div>
      </div>

      <div className="mt-6">
        <h2 className="mb-4 text-2xl font-semibold">Notes List</h2>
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
