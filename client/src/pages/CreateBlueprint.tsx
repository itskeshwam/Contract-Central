import { useState } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { useLocation } from "wouter";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateBlueprint } from "@/hooks/use-blueprints";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Plus, Trash2, ArrowLeft, LayoutTemplate } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { insertBlueprintSchema, insertFieldSchema } from "@shared/schema";

// Schema for the form
const formSchema = insertBlueprintSchema.extend({
  fields: z.array(insertFieldSchema.omit({ blueprintId: true })).min(1, "At least one field is required")
});

type FormValues = z.infer<typeof formSchema>;

export default function CreateBlueprint() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { mutate: createBlueprint, isPending } = useCreateBlueprint();

  const { register, control, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      fields: [{ label: "Contract Title", type: "text", positionX: 0, positionY: 0 }]
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "fields"
  });

  const onSubmit = (data: FormValues) => {
    createBlueprint(data, {
      onSuccess: () => {
        toast({ title: "Success", description: "Blueprint created successfully." });
        setLocation("/");
      },
      onError: (error) => {
        toast({ title: "Error", description: error.message, variant: "destructive" });
      }
    });
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="max-w-3xl mx-auto px-4 py-10">
        <Button variant="ghost" className="mb-6 pl-0 hover:bg-transparent hover:text-primary" onClick={() => setLocation("/")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>

        <div className="mb-8">
          <h1 className="text-3xl font-bold font-serif mb-2">Create Blueprint</h1>
          <p className="text-muted-foreground">Define the structure for a new type of contract.</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Basic Info */}
          <Card className="border-t-4 border-t-primary shadow-lg">
            <CardHeader>
              <CardTitle>Blueprint Details</CardTitle>
              <CardDescription>Name your blueprint template.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="name">Blueprint Name</Label>
                <Input 
                  id="name" 
                  {...register("name")} 
                  placeholder="e.g. Non-Disclosure Agreement" 
                  className="text-lg py-6"
                />
                {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
              </div>
            </CardContent>
          </Card>

          {/* Fields Editor */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-semibold font-serif">Fields Configuration</h3>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => append({ label: "", type: "text", positionX: 0, positionY: 0 })}
                className="shadow-sm"
              >
                <Plus className="h-4 w-4 mr-2" /> Add Field
              </Button>
            </div>

            {fields.map((field, index) => (
              <Card key={field.id} className="relative overflow-hidden hover:border-primary/50 transition-colors">
                <div className="absolute top-0 left-0 w-1 h-full bg-muted-foreground/20" />
                <CardContent className="pt-6">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                    
                    {/* Label Input */}
                    <div className="md:col-span-5 space-y-2">
                      <Label>Field Label</Label>
                      <Input 
                        {...register(`fields.${index}.label`)} 
                        placeholder="Field Name" 
                      />
                      {errors.fields?.[index]?.label && (
                        <p className="text-xs text-destructive">{errors.fields[index]?.label?.message}</p>
                      )}
                    </div>

                    {/* Type Select - We need to use Controller or manual integration for Select in react-hook-form if we want full type safety, but here is a simple implementation */}
                    <div className="md:col-span-3 space-y-2">
                      <Label>Type</Label>
                      <select 
                        {...register(`fields.${index}.type`)}
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <option value="text">Text Input</option>
                        <option value="date">Date Picker</option>
                        <option value="signature">Signature</option>
                        <option value="checkbox">Checkbox</option>
                      </select>
                    </div>

                    {/* Position Inputs (Simplified for grid layout) */}
                    <div className="md:col-span-3 grid grid-cols-2 gap-2">
                      <div className="space-y-2">
                        <Label className="text-xs text-muted-foreground">Grid X</Label>
                        <Input 
                          type="number" 
                          {...register(`fields.${index}.positionX`, { valueAsNumber: true })} 
                          min={0}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs text-muted-foreground">Grid Y</Label>
                        <Input 
                          type="number" 
                          {...register(`fields.${index}.positionY`, { valueAsNumber: true })} 
                          min={0}
                        />
                      </div>
                    </div>

                    {/* Remove Button */}
                    <div className="md:col-span-1 flex justify-end pb-1">
                      {fields.length > 1 && (
                        <Button 
                          type="button" 
                          variant="ghost" 
                          size="icon" 
                          className="text-muted-foreground hover:text-destructive"
                          onClick={() => remove(index)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="flex justify-end pt-6">
            <Button type="submit" size="lg" disabled={isPending} className="px-8 shadow-lg shadow-primary/20">
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <LayoutTemplate className="mr-2 h-4 w-4" />
                  Create Blueprint
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
