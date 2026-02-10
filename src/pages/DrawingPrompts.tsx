
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import DashboardSidebar from "@/components/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { Loader2, RefreshCw, Pencil } from "lucide-react";
import DrawingCanvas from "@/components/Canvas/DrawingCanvas";
import { generateDrawingPrompt } from "@/lib/api";

const DrawingPrompts = () => {
  const { toast } = useToast();
  const [currentPrompt, setCurrentPrompt] = useState("");
  const [tips, setTips] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const loadPrompt = async () => {
    setIsLoading(true);
    try {
      const data = await generateDrawingPrompt();
      setCurrentPrompt(data.prompt);
      setTips(data.tips || []);
      toast({ title: "New drawing prompt! 🎨", description: "Time to get creative!" });
    } catch (error: any) {
      toast({ title: "Oops!", description: error.message || "Could not load prompt.", variant: "destructive" });
      // Fallback prompt
      setCurrentPrompt("Draw your favorite animal doing something funny! 🎨");
      setTips(["Start with the body shape", "Add fun details and accessories"]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPrompt();
  }, []);

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-kidz-background">
      <DashboardSidebar />

      <main className="flex-1 p-4 lg:p-8 pt-16 lg:pt-8">
        <div className="kidz-container">
          <header className="mb-8">
            <h1 className="text-3xl font-bold mb-2 flex items-center">
              <Pencil className="mr-2 h-8 w-8 text-kidz-primary" />
              Drawing Studio
            </h1>
            <p className="text-gray-600">AI-generated drawing prompts — every challenge is unique!</p>
          </header>

          <div className="kidz-card border-kidz-primary mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Your Drawing Challenge</h2>
              <Button onClick={loadPrompt} variant="outline" disabled={isLoading} className="border-kidz-primary">
                {isLoading ? <Loader2 className="animate-spin h-4 w-4" /> : <RefreshCw className="h-4 w-4" />}
                <span className="ml-2">New Prompt</span>
              </Button>
            </div>

            {isLoading && !currentPrompt ? (
              <div className="text-center py-8">
                <Loader2 className="animate-spin h-8 w-8 text-kidz-primary mx-auto mb-3" />
                <p className="text-gray-500">AI is thinking of a creative challenge...</p>
              </div>
            ) : (
              <>
                <div className="bg-kidz-light/50 rounded-lg p-5 mb-4 border border-kidz-light">
                  <p className="text-xl font-medium text-center">{currentPrompt}</p>
                </div>
                {tips.length > 0 && (
                  <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
                    <p className="text-sm font-medium text-blue-700 mb-2">💡 Drawing Tips:</p>
                    <ul className="text-sm text-blue-600 list-disc pl-5 space-y-1">
                      {tips.map((tip, i) => <li key={i}>{tip}</li>)}
                    </ul>
                  </div>
                )}
              </>
            )}
          </div>

          <DrawingCanvas />
        </div>
      </main>
    </div>
  );
};

export default DrawingPrompts;
