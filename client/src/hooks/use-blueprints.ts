import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { 
  BlueprintWithFields, 
  CreateBlueprintRequest 
} from "@shared/schema";

// GET /api/blueprints
export function useBlueprints() {
  return useQuery({
    queryKey: [api.blueprints.list.path],
    queryFn: async () => {
      const res = await fetch(api.blueprints.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch blueprints");
      // @ts-ignore
      return (await res.json()) as BlueprintWithFields[];
    },
  });
}

// GET /api/blueprints/:id
export function useBlueprint(id: number | null) {
  return useQuery({
    queryKey: [api.blueprints.get.path, id],
    enabled: !!id,
    queryFn: async () => {
      if (!id) return null;
      const url = buildUrl(api.blueprints.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch blueprint");
      // @ts-ignore
      return (await res.json()) as BlueprintWithFields;
    },
  });
}

// POST /api/blueprints
export function useCreateBlueprint() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateBlueprintRequest) => {
      const res = await fetch(api.blueprints.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create blueprint");
      return await res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.blueprints.list.path] }),
  });
}

// DELETE /api/blueprints/:id
export function useDeleteBlueprint() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.blueprints.delete.path, { id });
      const res = await fetch(url, { method: "DELETE", credentials: "include" });
      if (!res.ok) throw new Error("Failed to delete blueprint");
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [api.blueprints.list.path] }),
  });
}
