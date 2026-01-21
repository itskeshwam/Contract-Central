import { useState } from "react";
import { Link } from "wouter";
import { useContracts, useContractTransition } from "@/hooks/use-contracts";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { 
  Table, 
  TableHeader, 
  TableRow, 
  TableHead, 
  TableBody, 
  TableCell 
} from "@/components/ui/table";
import { 
  Loader2, 
  Search, 
  FilePlus, 
  Eye, 
  Send, 
  CheckCircle, 
  Lock, 
  XCircle,
  ShieldCheck
} from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  const { data: contracts, isLoading } = useContracts();
  const { mutate: transition, isPending: isTransitioning } = useContractTransition();
  const { toast } = useToast();
  const [search, setSearch] = useState("");

  const handleTransition = (id: number, action: 'approve' | 'send' | 'sign' | 'lock' | 'revoke') => {
    transition({ id, action }, {
      onSuccess: () => {
        toast({
          title: "Contract Updated",
          description: `Contract successfully transitioned: ${action}`,
        });
      },
      onError: (err) => {
        toast({
          title: "Update Failed",
          description: err.message,
          variant: "destructive",
        });
      }
    });
  };

  const filteredContracts = contracts?.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.blueprint.name.toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold font-serif text-foreground">Contract Dashboard</h1>
            <p className="text-muted-foreground mt-1">Manage and track your document lifecycle.</p>
          </div>
          <Link href="/contracts/new">
            <Button className="shadow-lg shadow-primary/25">
              <FilePlus className="h-4 w-4 mr-2" />
              Create Contract
            </Button>
          </Link>
        </div>

        {/* Filters */}
        <div className="bg-card rounded-xl border shadow-sm p-4 mb-8 flex items-center gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search contracts..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 border-none bg-muted/50 focus:bg-background transition-colors"
            />
          </div>
          <div className="text-sm text-muted-foreground ml-auto">
            Showing {filteredContracts?.length || 0} contracts
          </div>
        </div>

        {/* Contracts List */}
        <Card className="border-none shadow-xl bg-card/50 backdrop-blur-sm overflow-hidden">
          <Table>
            <TableHeader className="bg-muted/30">
              <TableRow>
                <TableHead className="w-[300px]">Contract Name</TableHead>
                <TableHead>Blueprint</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <AnimatePresence>
                {filteredContracts?.map((contract) => (
                  <motion.tr 
                    key={contract.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="group hover:bg-muted/30 transition-colors border-b last:border-0"
                  >
                    <TableCell className="font-medium">
                      <div className="flex flex-col">
                        <span className="text-base text-foreground group-hover:text-primary transition-colors">{contract.name}</span>
                        <span className="text-xs text-muted-foreground font-mono">ID: #{contract.id.toString().padStart(4, '0')}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <span className="bg-primary/10 text-primary px-2 py-1 rounded text-xs font-semibold">
                          {contract.blueprint.name}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground font-mono">
                      {contract.createdAt ? format(new Date(contract.createdAt), 'MMM d, yyyy') : '-'}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={contract.status} />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        
                        {/* Action Buttons based on Status */}
                        {contract.status === 'created' && (
                          <>
                            <Button 
                              size="sm" 
                              variant="outline" 
                              className="h-8 border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700 text-emerald-600"
                              onClick={() => handleTransition(contract.id, 'approve')}
                              disabled={isTransitioning}
                            >
                              <CheckCircle className="h-3.5 w-3.5 mr-1" />
                              Approve
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="h-8 text-destructive hover:bg-destructive/10"
                              onClick={() => handleTransition(contract.id, 'revoke')}
                              disabled={isTransitioning}
                            >
                              <XCircle className="h-3.5 w-3.5" />
                            </Button>
                          </>
                        )}

                        {contract.status === 'approved' && (
                          <>
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="h-8 border-blue-200 hover:bg-blue-50 hover:text-blue-700 text-blue-600"
                              onClick={() => handleTransition(contract.id, 'send')}
                              disabled={isTransitioning}
                            >
                              <Send className="h-3.5 w-3.5 mr-1" />
                              Send
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="h-8 text-destructive hover:bg-destructive/10"
                              onClick={() => handleTransition(contract.id, 'revoke')}
                              disabled={isTransitioning}
                            >
                              <XCircle className="h-3.5 w-3.5" />
                            </Button>
                          </>
                        )}

                        {contract.status === 'sent' && (
                          <>
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="h-8 border-purple-200 hover:bg-purple-50 hover:text-purple-700 text-purple-600"
                              onClick={() => handleTransition(contract.id, 'sign')}
                              disabled={isTransitioning}
                            >
                              <ShieldCheck className="h-3.5 w-3.5 mr-1" />
                              Sign
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              className="h-8 text-destructive hover:bg-destructive/10"
                              onClick={() => handleTransition(contract.id, 'revoke')}
                              disabled={isTransitioning}
                            >
                              <XCircle className="h-3.5 w-3.5" />
                            </Button>
                          </>
                        )}

                        {contract.status === 'signed' && (
                          <Button 
                            size="sm" 
                            variant="outline"
                            className="h-8 border-slate-300 hover:bg-slate-100"
                            onClick={() => handleTransition(contract.id, 'lock')}
                            disabled={isTransitioning}
                          >
                            <Lock className="h-3.5 w-3.5 mr-1" />
                            Lock
                          </Button>
                        )}

                        <Link href={`/contracts/${contract.id}`}>
                          <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                            <Eye className="h-4 w-4 text-muted-foreground" />
                          </Button>
                        </Link>
                      </div>
                    </TableCell>
                  </motion.tr>
                ))}
              </AnimatePresence>

              {(!filteredContracts || filteredContracts.length === 0) && (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                    No contracts found. <Link href="/contracts/new" className="text-primary hover:underline font-medium">Create one now.</Link>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Card>
      </div>
    </div>
  );
}
