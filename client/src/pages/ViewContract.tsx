import { useRoute, Link } from "wouter";
import { useContract, useContractTransition } from "@/hooks/use-contracts";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, ArrowLeft, Calendar, FileText, CheckCircle, Send, ShieldCheck, Lock, XCircle } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

export default function ViewContract() {
  const [, params] = useRoute("/contracts/:id");
  const contractId = params ? parseInt(params.id) : 0;
  
  const { data: contract, isLoading } = useContract(contractId);
  const { mutate: transition, isPending: isTransitioning } = useContractTransition();
  const { toast } = useToast();

  const handleTransition = (action: 'approve' | 'send' | 'sign' | 'lock' | 'revoke') => {
    if (!contractId) return;
    
    transition({ id: contractId, action }, {
      onSuccess: () => {
        toast({ title: "Success", description: `Contract status updated to ${action}.` });
      },
      onError: (err) => {
        toast({ title: "Failed", description: err.message, variant: "destructive" });
      }
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!contract) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center space-y-4">
        <h1 className="text-2xl font-bold">Contract not found</h1>
        <Link href="/"><Button variant="outline">Return Home</Button></Link>
      </div>
    );
  }

  const getFieldDisplay = (field: any, value: string) => {
    if (field.type === 'checkbox') return value === 'true' ? 'Yes' : 'No';
    if (field.type === 'date' && value) return format(new Date(value), 'MMMM d, yyyy');
    return value || <span className="text-muted-foreground italic">Empty</span>;
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="max-w-4xl mx-auto px-4 py-10">
        <Button variant="ghost" className="mb-6 pl-0" onClick={() => window.history.back()}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>

        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 pb-8 border-b">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold font-serif">{contract.name}</h1>
              <StatusBadge status={contract.status} className="text-sm py-1 px-3" />
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <FileText className="h-4 w-4" />
                Blueprint: {contract.blueprint.name}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                Created: {contract.createdAt ? format(new Date(contract.createdAt), 'PPP') : 'N/A'}
              </span>
            </div>
          </div>

          <div className="flex gap-2">
            {/* Context-aware action buttons */}
            {contract.status === 'created' && (
              <Button onClick={() => handleTransition('approve')} disabled={isTransitioning} className="bg-emerald-600 hover:bg-emerald-700">
                <CheckCircle className="mr-2 h-4 w-4" /> Approve
              </Button>
            )}
            {contract.status === 'approved' && (
              <Button onClick={() => handleTransition('send')} disabled={isTransitioning} className="bg-blue-600 hover:bg-blue-700">
                <Send className="mr-2 h-4 w-4" /> Send
              </Button>
            )}
            {contract.status === 'sent' && (
              <Button onClick={() => handleTransition('sign')} disabled={isTransitioning} className="bg-purple-600 hover:bg-purple-700">
                <ShieldCheck className="mr-2 h-4 w-4" /> Sign
              </Button>
            )}
            {contract.status === 'signed' && (
              <Button onClick={() => handleTransition('lock')} disabled={isTransitioning} variant="secondary">
                <Lock className="mr-2 h-4 w-4" /> Lock
              </Button>
            )}
            {['created', 'approved', 'sent'].includes(contract.status) && (
              <Button onClick={() => handleTransition('revoke')} disabled={isTransitioning} variant="destructive">
                <XCircle className="mr-2 h-4 w-4" /> Revoke
              </Button>
            )}
          </div>
        </div>

        {/* Contract Body (Paper Effect) */}
        <Card className="shadow-2xl border-none bg-white rounded-none min-h-[600px] relative">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-primary/20 via-primary/40 to-primary/20" />
          <CardHeader className="pb-2 border-b">
            <div className="flex justify-between items-center opacity-50 text-xs uppercase tracking-widest">
              <span>CONFIDENTIAL</span>
              <span>{contract.blueprint.name}</span>
            </div>
          </CardHeader>
          <CardContent className="pt-8 px-8 md:px-16 space-y-8">
            <div className="text-center pb-8">
              <h2 className="text-2xl font-serif font-bold uppercase tracking-wide border-b-2 border-black inline-block pb-2">
                {contract.name}
              </h2>
            </div>

            <div className="grid gap-8">
              {contract.fieldValues.map((fv) => (
                <div key={fv.id} className="grid grid-cols-1 md:grid-cols-3 gap-4 border-b border-dashed border-gray-200 pb-4">
                  <div className="md:col-span-1 text-sm font-medium text-gray-500 uppercase tracking-wide pt-1">
                    {fv.field.label}
                  </div>
                  <div className="md:col-span-2 text-lg font-serif text-gray-900">
                    {getFieldDisplay(fv.field, fv.value || "")}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-16 pt-8 border-t-2 border-black">
              <div className="flex justify-between items-end">
                <div className="text-sm text-gray-500">
                  <p>Electronically generated by ContractFlow Platform.</p>
                  <p>Document ID: {contract.id}</p>
                </div>
                {contract.status === 'signed' || contract.status === 'locked' ? (
                   <div className="border-4 border-emerald-600 text-emerald-600 px-4 py-2 font-bold text-xl uppercase -rotate-12 opacity-80">
                     SIGNED
                   </div>
                ) : null}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
