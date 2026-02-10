
import { useState } from "react";
import DashboardSidebar from "@/components/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { Star, Loader2, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { generateAdventureScene, type AdventureScene } from "@/lib/api";

const Adventures = () => {
  const { toast } = useToast();
  const [scene, setScene] = useState<AdventureScene | null>(null);
  const [history, setHistory] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const startAdventure = async () => {
    setIsLoading(true);
    setHistory([]);

    try {
      const data = await generateAdventureScene();
      setScene(data.scene);
      setHistory([data.scene.content]);
      toast({ title: "Adventure begins! 🗺️", description: data.scene.title });
    } catch (error: any) {
      toast({ title: "Oops!", description: error.message || "Could not start adventure.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const makeChoice = async (choiceText: string) => {
    if (!scene) return;
    setIsLoading(true);

    try {
      const data = await generateAdventureScene(scene.content, choiceText, history);
      setScene(data.scene);
      setHistory(prev => [...prev, `Choice: ${choiceText}`, data.scene.content]);
      toast({ title: data.scene.title, description: "The adventure continues..." });
    } catch (error: any) {
      toast({ title: "Oops!", description: error.message || "Could not continue adventure.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-kidz-background">
      <DashboardSidebar />

      <main className="flex-1 p-4 lg:p-8 pt-16 lg:pt-8">
        <div className="kidz-container">
          <header className="mb-8">
            <h1 className="text-3xl font-bold mb-2">AI Adventure</h1>
            <p className="text-gray-600">Every adventure is unique — powered by AI storytelling!</p>
          </header>

          <div className="kidz-card border-kidz-primary max-w-4xl mx-auto">
            {!scene && !isLoading ? (
              <div className="text-center py-16">
                <Star className="h-16 w-16 text-kidz-primary/40 mx-auto mb-4" />
                <p className="text-xl text-gray-500 mb-6">Ready for a magical adventure?</p>
                <p className="text-sm text-gray-400 mb-6">AI will create a unique choose-your-own-adventure just for you!</p>
                <Button onClick={startAdventure} className="px-8 py-3 text-lg bg-kidz-primary hover:bg-kidz-dark">
                  🗺️ Start New Adventure
                </Button>
              </div>
            ) : isLoading ? (
              <div className="text-center py-16">
                <Loader2 className="h-12 w-12 animate-spin text-kidz-primary mx-auto mb-4" />
                <p className="text-lg text-gray-600">{scene ? "The adventure continues..." : "Creating your adventure..."}</p>
              </div>
            ) : scene ? (
              <>
                <div className="flex items-center mb-4">
                  <div className="bg-kidz-light p-3 rounded-full"><Star className="h-6 w-6 text-kidz-dark" /></div>
                  <h3 className="text-xl font-bold ml-3">{scene.title}</h3>
                  <span className="ml-auto text-xs text-gray-400">Scene {Math.ceil(history.length / 2)}</span>
                </div>

                <div className="bg-kidz-light/50 rounded-lg p-6 mb-6 border border-kidz-light">
                  <p className="text-xl mb-8">{scene.content}</p>

                  {scene.isEnding ? (
                    <div className="text-center">
                      <p className="text-lg font-bold text-kidz-primary mb-4">🎉 The End!</p>
                      <Button onClick={startAdventure} className="bg-kidz-primary hover:bg-kidz-dark">
                        <RefreshCw className="mr-2 h-4 w-4" /> Start New Adventure
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {scene.choices.map((choice, index) => (
                        <Button
                          key={index}
                          onClick={() => makeChoice(choice.text)}
                          className="w-full text-left justify-start text-lg p-4 bg-white hover:bg-kidz-light text-kidz-dark border border-kidz-light"
                          disabled={isLoading}
                        >
                          {choice.text}
                        </Button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="text-center">
                  <Button onClick={startAdventure} variant="outline" className="border-kidz-primary hover:bg-kidz-light" disabled={isLoading}>
                    Start Over
                  </Button>
                </div>
              </>
            ) : null}
          </div>
        </div>
      </main>
    </div>
  );
};

export default Adventures;
