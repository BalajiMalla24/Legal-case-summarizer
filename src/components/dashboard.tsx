/**
 * v0 by Vercel.
 * @see https://v0.dev/t/3V5b7zYj7gS
 * Documentation: https://v0.dev/docs#integrating-generated-code-into-your-nextjs-app
 */
'use client';

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { LayoutGrid, FileText, Upload, Search, LogOut, LogIn, UserPlus } from "lucide-react"
import { useEffect, useState, useMemo } from "react";
import { SummarizeDocumentOutput, summarizeDocument } from "@/ai/flows/summarize-document-flow.ts";
import { AlertDialog, AlertDialogAction, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "./ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/auth-context";
import { useRouter } from "next/navigation";
import { Download } from "lucide-react";
import { addDoc, collection, onSnapshot, query, orderBy, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import Link from "next/link";
import { Label } from "./ui/label";

type CaseSummary = SummarizeDocumentOutput & {
  id: string;
  createdAt: Timestamp;
};


export function Dashboard() {
  const [activeSummary, setActiveSummary] = useState<SummarizeDocumentOutput | null>(null);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [savedSummaries, setSavedSummaries] = useState<CaseSummary[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [wordCount, setWordCount] = useState<number | undefined>(undefined);
  const { toast } = useToast();
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Only fetch summaries if the user is logged in.
    if (!user) {
      setSavedSummaries([]); // Clear summaries if user logs out
      return;
    }

    const q = query(collection(db, "users", user.uid, "summaries"), orderBy("createdAt", "desc"));
    
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const summaries: CaseSummary[] = [];
      querySnapshot.forEach((doc) => {
        summaries.push({ id: doc.id, ...doc.data() } as CaseSummary);
      });
      setSavedSummaries(summaries);
    }, (error) => {
        console.error("Error fetching summaries:", error);
        toast({
            title: 'Error Fetching Summaries',
            description: 'Could not retrieve saved summaries from the database.',
            variant: 'destructive'
        });
    });

    return () => unsubscribe();
  }, [user, toast]);
  
  const filteredSummaries = useMemo(() => {
    if (!searchQuery) {
      return savedSummaries;
    }
    return savedSummaries.filter((summary) => {
      const searchTerm = searchQuery.toLowerCase();
      // Handle potential undefined fields by providing a default empty string
      return (
        (summary.facts || '').toLowerCase().includes(searchTerm) ||
        (summary.issues || '').toLowerCase().includes(searchTerm) ||
        (summary.law || '').toLowerCase().includes(searchTerm) ||
        (summary.analysis || '').toLowerCase().includes(searchTerm) ||
        (summary.conclusion || '').toLowerCase().includes(searchTerm)
      );
    });
  }, [searchQuery, savedSummaries]);


  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsSummarizing(true);
    setActiveSummary(null);

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      const documentDataUri = reader.result as string;
      try {
        const result = await summarizeDocument({ documentDataUri, wordCount });
        
        // If the user is logged in, save the summary to Firestore.
        if (user) {
          const newSummaryData = {
            ...result,
            createdAt: Timestamp.now()
          };
          await addDoc(collection(db, "users", user.uid, "summaries"), newSummaryData);
        }
        
        // Show the summary dialog to all users (logged in or not).
        setActiveSummary(result);

      } catch (error: any) {
        console.error("Error summarizing document:", error);
        toast({
            title: 'Error Summarizing Document',
            description: error.message || 'An unexpected error occurred.',
            variant: 'destructive'
        })
      } finally {
        setIsSummarizing(false);
      }
    };
    reader.onerror = (error) => {
        console.error("Error reading file:", error);
        toast({
            title: 'Error Reading File',
            description: 'Failed to read the file. Please try again.',
            variant: 'destructive'
        })
        setIsSummarizing(false);
    }
  };

  const handleDownload = () => {
    if (!activeSummary) return;

    const content = `
Case Summary
============

Facts
-----
${activeSummary.facts}

Issues
------
${activeSummary.issues}

Law
---
${activeSummary.law}

Analysis
--------
${activeSummary.analysis}

Conclusion
----------
${activeSummary.conclusion}
    `;

    const blob = new Blob([content.trim()], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'case-summary.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };


  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="flex items-center justify-between h-16 px-6 border-b">
        <div className="flex items-center gap-3">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-6 w-6 text-primary"
          >
            <path d="M12 22V12" />
            <path d="M12 12H2.5" />
            <path d="M12 12H21.5" />
            <path d="M4.5 12L7 17" />
            <path d="M19.5 12L17 17" />
            <path d="M12 2L4 6" />
            <path d="M12 2L20 6" />
          </svg>
          <h1 className="text-xl font-semibold">LegalAssist</h1>
        </div>
        <div className="flex items-center gap-4">
            {user || loading ? (
                 user && (
                    <>
                        <Button variant="default">
                            <LayoutGrid className="w-4 h-4 mr-2" />
                            Dashboard
                        </Button>
                        <Button variant="ghost" onClick={logout}>
                            <LogOut className="w-4 h-4 mr-2" />
                            Logout
                        </Button>
                    </>
                 )
            ) : (
                <>
                    <Button asChild variant="ghost">
                        <Link href="/login">
                            <LogIn className="w-4 h-4 mr-2" />
                            Login
                        </Link>
                    </Button>
                    <Button asChild>
                         <Link href="/signup">
                            <UserPlus className="w-4 h-4 mr-2" />
                            Sign Up
                        </Link>
                    </Button>
                </>
            )}
        </div>
      </header>
      <main className="flex-1 p-6">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h2 className="text-3xl font-bold">{user ? `Welcome, ${user.email}`: "Dashboard"}</h2>
            <p className="text-muted-foreground">Manage your legal cases and documents</p>
          </div>
          
          <div className="mb-12">
             {user && (
                <div className="relative mb-8">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      type="search"
                      placeholder="Search cases by keyword..."
                      className="pl-10 w-full"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
             )}
            <div className="text-center py-16 border rounded-lg border-dashed">
                <div className="inline-flex items-center justify-center bg-secondary rounded-full p-4 mb-4">
                    <FileText className="w-10 h-10 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-2">Summarize a New Document</h3>
                <p className="text-muted-foreground mb-6">Upload a legal case document to get an AI-generated summary.</p>
                <div className="flex justify-center items-center gap-4">
                    <div className="space-y-2 text-left">
                        <Label htmlFor="word-count">Desired Word Count (Optional)</Label>
                        <Input
                            id="word-count"
                            type="number"
                            placeholder="e.g., 250"
                            className="w-48"
                            value={wordCount || ''}
                            onChange={(e) => setWordCount(e.target.value ? parseInt(e.target.value, 10) : undefined)}
                            disabled={isSummarizing}
                        />
                    </div>
                    <Button asChild className="self-end">
                        <label htmlFor="file-upload" className="cursor-pointer">
                            {isSummarizing ? (
                            <>
                                <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></span>
                                Summarizing...
                            </>
                            ) : (
                            <>
                                <Upload className="w-4 h-4 mr-2" />
                                Upload & Summarize
                            </>
                            )}
                        </label>
                    </Button>
                </div>
                <input id="file-upload" type="file" className="hidden" accept=".pdf,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" onChange={handleFileChange} disabled={isSummarizing}/>
            </div>
          </div>
          
          {user && (
            <div>
                <h3 className="text-2xl font-bold mb-4">Recent Summaries</h3>
                <div className="space-y-4">
                {filteredSummaries.length > 0 ? (
                    filteredSummaries.map((summary) => (
                    <Card key={summary.id} className="cursor-pointer hover:bg-muted/50" onClick={() => setActiveSummary(summary)}>
                        <CardHeader>
                        <CardTitle className="text-lg">Case Summary</CardTitle>
                        <CardDescription>
                            {summary.createdAt ? new Date(summary.createdAt.seconds * 1000).toLocaleString() : 'Date not available'}
                        </CardDescription>
                        </CardHeader>
                        <CardContent>
                        <p className="line-clamp-2 text-sm text-muted-foreground">
                            {summary.facts}
                        </p>
                        </CardContent>
                    </Card>
                    ))
                ) : (
                    <div className="text-center py-12 text-muted-foreground">
                    <p>{searchQuery ? "No summaries match your search." : "No summaries saved yet. Upload a document to get started."}</p>
                    </div>
                )}
                </div>
            </div>
          )}
        </div>
      </main>
       <AlertDialog open={!!activeSummary} onOpenChange={(isOpen) => !isOpen && setActiveSummary(null)}>
        <AlertDialogContent className="max-w-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Case Summary</AlertDialogTitle>
            {activeSummary && (
              <AlertDialogDescription asChild>
                <div className="space-y-4 text-sm text-foreground max-h-[70vh] overflow-y-auto p-4">
                  <div>
                    <h3 className="font-semibold text-lg mb-1">Facts</h3>
                    <p className="text-sm text-muted-foreground">{activeSummary.facts}</p>
                  </div>
                   <div className="mt-4">
                    <h3 className="font-semibold text-lg mb-1">Issues</h3>
                    <p className="text-sm text-muted-foreground">{activeSummary.issues}</p>
                  </div>
                   <div className="mt-4">
                    <h3 className="font-semibold text-lg mb-1">Law</h3>
                    <p className="text-sm text-muted-foreground">{activeSummary.law}</p>
                  </div>
                   <div className="mt-4">
                    <h3 className="font-semibold text-lg mb-1">Analysis</h3>
                    <p className="text-sm text-muted-foreground">{activeSummary.analysis}</p>
                  </div>
                   <div className="mt-4">
                    <h3 className="font-semibold text-lg mb-1">Conclusion</h3>
                    <p className="text-sm text-muted-foreground">{activeSummary.conclusion}</p>
                  </div>
                </div>
              </AlertDialogDescription>
            )}
          </AlertDialogHeader>
          <AlertDialogFooter>
             <Button variant="outline" onClick={handleDownload}>
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
            <AlertDialogAction onClick={() => setActiveSummary(null)}>Close</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
