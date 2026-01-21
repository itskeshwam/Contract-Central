import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { useBlueprints } from "@/hooks/use-blueprints";
import { useCreateContract } from "@/hooks/use-contracts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, ArrowLeft, FilePlus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { BlueprintWithFields } from "@shared/schema";

export default function CreateContract() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { data: blueprints, isLoading: loadingBlueprints } = useBlueprints();
  const { mutate: createContract, isPending } = useCreateContract();
  
  const [selectedBlueprintId, setSelectedBlueprintId] = useState<string>("");
  const [selectedBlueprint, setSelectedBlueprint] = useState<BlueprintWithFields | null>(null);

  // We manage form state manually here because dynamic fields are tricky with typed forms
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [contractName, setContractName] = useState("");

  useEffect(() => {
    if (selectedBlueprintId && blueprints) {
      const bp = blueprints.find(b => b.id.toString() === selectedBlueprintId);
      setSelectedBlueprint(bp || null);
      setFormData({}); // Reset dynamic fields
    }
  }, [selectedBlueprintId, blueprints]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!contractName.trim()) {
      toast({ title: "Validation Error", description: "Contract name is required", variant: "destructive" });
      return;
    }

    if (!selectedBlueprint) {
      toast({ title: "Validation Error", description: "Please select a blueprint", variant: "destructive" });
      return;
    }

    // Convert formData map to array required by API
    const fieldValues = selectedBlueprint.fields.map(field => ({
      fieldId: field.id,
      value: formData[field.id.toString()] || ""
    }));

    createContract({
      name: contractName,
      blueprintId: selectedBlueprint.id,
      fieldValues
    }, {
      onSuccess: () => {
        toast({ title: "Success", description: "Contract created successfully!" });
        setLocation("/");
      },
      onError: (err) => {
        toast({ title: "Error", description: err.message, variant: "destructive" });
      }
    });
  };

  const handleFieldChange = (fieldId: number, value: string) => {
    setFormData(prev => ({ ...prev, [fieldId]: value }));
  };

  if (loadingBlueprints) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="max-w-2xl mx-auto px-4 py-10">
        <Button variant="ghost" className="mb-6 pl-0" onClick={() => setLocation("/")}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>

        <div className="mb-8">
          <h1 className="text-3xl font-bold font-serif mb-2">New Contract</h1>
          <p className="text-muted-foreground">Start a new agreement from a blueprint.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* Step 1: Select Blueprint */}
          <Card className="shadow-md">
            <CardHeader>
              <CardTitle>1. Select Template</CardTitle>
            </CardHeader>
            <CardContent>
              <Select value={selectedBlueprintId} onValueChange={setSelectedBlueprintId}>
                <SelectTrigger className="w-full h-12 text-lg">
                  <SelectValue placeholder="Choose a blueprint..." />
                </SelectTrigger>
                <SelectContent>
                  {blueprints?.map(bp => (
                    <SelectItem key={bp.id} value={bp.id.toString()}>
                      {bp.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Step 2: Contract Details */}
          {selectedBlueprint && (
            <Card className="shadow-lg border-t-4 border-t-primary animate-in fade-in slide-in-from-bottom-4 duration-500">
              <CardHeader>
                <CardTitle>2. Contract Details</CardTitle>
                <CardDescription>Fill in the specifics for this {selectedBlueprint.name}.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                
                <div className="space-y-2">
                  <Label htmlFor="contractName">Contract Name</Label>
                  <Input 
                    id="contractName"
                    value={contractName}
                    onChange={(e) => setContractName(e.target.value)}
                    placeholder="e.g. NDA for John Doe"
                    className="text-lg py-6 font-medium"
                    autoFocus
                  />
                </div>

                <div className="space-y-4 pt-4 border-t">
                  <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground mb-4">
                    Document Fields
                  </h3>
                  
                  {selectedBlueprint.fields.length === 0 && (
                    <p className="text-sm text-muted-foreground italic">No fields defined in this blueprint.</p>
                  )}

                  {selectedBlueprint.fields.map((field) => (
                    <div key={field.id} className="space-y-2">
                      <Label htmlFor={`field-${field.id}`}>{field.label}</Label>
                      
                      {field.type === 'text' && (
                        <Input 
                          id={`field-${field.id}`}
                          value={formData[field.id] || ''}
                          onChange={(e) => handleFieldChange(field.id, e.target.value)}
                          placeholder={`Enter ${field.label.toLowerCase()}...`}
                        />
                      )}

                      {field.type === 'date' && (
                        <Input 
                          id={`field-${field.id}`}
                          type="date"
                          value={formData[field.id] || ''}
                          onChange={(e) => handleFieldChange(field.id, e.target.value)}
                        />
                      )}

                      {field.type === 'checkbox' && (
                        <div className="flex items-center space-x-2 pt-1">
                          <Checkbox 
                            id={`field-${field.id}`}
                            checked={formData[field.id] === 'true'}
                            onCheckedChange={(checked) => handleFieldChange(field.id, checked ? 'true' : 'false')}
                          />
                          <label htmlFor={`field-${field.id}`} className="text-sm text-muted-foreground cursor-pointer">
                            {field.label}
                          </label>
                        </div>
                      )}

                      {field.type === 'signature' && (
                        <Input 
                          id={`field-${field.id}`}
                          value={formData[field.id] || ''}
                          onChange={(e) => handleFieldChange(field.id, e.target.value)}
                          placeholder="Type full name to sign"
                          className="font-serif italic bg-muted/20"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <div className="flex justify-end pt-4">
            <Button 
              type="submit" 
              size="lg" 
              disabled={isPending || !selectedBlueprint}
              className="px-8 shadow-lg shadow-primary/20"
            >
              {isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <FilePlus className="mr-2 h-4 w-4" />
                  Create Contract
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
