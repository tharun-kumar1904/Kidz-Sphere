
import { useState } from "react";
import DashboardSidebar from "@/components/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { BookOpen, Volume2, Pause, Loader2, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { generateStory } from "@/lib/api";

const Stories = () => {
  const { toast } = useToast();
  const [currentStory, setCurrentStory] = useState<{
    title: string;
    content: string;
    moral?: string;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const loadNewStory = async () => {
    if (isPlaying) stopSpeech();
    setIsLoading(true);

    try {
      const data = await generateStory(7);
      setCurrentStory(data.story);
      toast({ title: "New story loaded! ✨", description: data.story.title });
    } catch (error: any) {
      toast({
        title: "Oops!",
        description: error.message || "Could not generate a story right now.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const startSpeech = () => {
    if (!currentStory || !("speechSynthesis" in window)) {
      toast({ title: "Not supported", description: "Speech synthesis is not supported in your browser.", variant: "destructive" });
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(currentStory.content);
    utterance.rate = 0.9;
    utterance.pitch = 1.1;

    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => v.name.includes("Google") && v.name.includes("Female"))
      || voices.find(v => v.name.includes("Female"));
    if (preferredVoice) utterance.voice = preferredVoice;

    utterance.onend = () => {
      setIsPlaying(false);
      toast({ title: "Story ended", description: "The narration has finished." });
    };

    window.speechSynthesis.speak(utterance);
    setIsPlaying(true);
    toast({ title: "Story Time 🎧", description: "Story narration has started!" });
  };

  const stopSpeech = () => {
    window.speechSynthesis.cancel();
    setIsPlaying(false);
  };

  const toggleSpeech = () => (isPlaying ? stopSpeech() : startSpeech());

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-kidz-background">
      <DashboardSidebar />

      <main className="flex-1 p-4 lg:p-8 pt-16 lg:pt-8">
        <div className="kidz-container">
          <header className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Story Time</h1>
            <p className="text-gray-600">Magical AI-generated stories to spark imagination!</p>
          </header>

          <div className="kidz-card border-kidz-primary max-w-4xl mx-auto">
            {!currentStory && !isLoading ? (
              <div className="text-center py-12">
                <BookOpen className="h-16 w-16 text-kidz-primary/40 mx-auto mb-4" />
                <p className="text-xl text-gray-500 mb-6">Click below to generate a magical story!</p>
                <Button onClick={loadNewStory} className="px-8 py-3 text-lg bg-kidz-primary hover:bg-kidz-dark">
                  <Sparkles className="mr-2 h-5 w-5" />
                  Generate a Story
                </Button>
              </div>
            ) : isLoading ? (
              <div className="text-center py-16">
                <Loader2 className="h-12 w-12 animate-spin text-kidz-primary mx-auto mb-4" />
                <p className="text-xl text-gray-600">Creating a magical story just for you...</p>
                <p className="text-sm text-gray-400 mt-2">Our AI storyteller is writing something special ✨</p>
              </div>
            ) : currentStory ? (
              <>
                <div className="flex items-center mb-4">
                  <div className="bg-kidz-light p-3 rounded-full">
                    <BookOpen className="h-6 w-6 text-kidz-dark" />
                  </div>
                  <h3 className="text-xl font-bold ml-3">{currentStory.title}</h3>
                </div>

                <div className="bg-kidz-light/50 rounded-lg p-6 mb-6 border border-kidz-light">
                  <div className="prose max-w-none">
                    {currentStory.content.split("\n\n").map((paragraph, index) => (
                      <p key={index} className="mb-4 text-lg">{paragraph}</p>
                    ))}
                  </div>
                  {currentStory.moral && (
                    <div className="mt-4 p-3 bg-amber-50 rounded-lg border border-amber-200">
                      <p className="text-amber-800 font-medium">💡 Moral: {currentStory.moral}</p>
                    </div>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <Button onClick={loadNewStory} disabled={isLoading} className="px-6 py-2 text-lg bg-kidz-primary hover:bg-kidz-dark">
                    <Sparkles className="mr-2 h-5 w-5" />
                    Read Another Story
                  </Button>
                  <Button onClick={toggleSpeech} className={`px-6 py-2 text-lg ${isPlaying ? "bg-amber-500 hover:bg-amber-600" : "bg-kidz-secondary hover:bg-kidz-accent"}`}>
                    {isPlaying ? (<><Pause className="mr-2 h-5 w-5" /> Stop Narration</>) : (<><Volume2 className="mr-2 h-5 w-5" /> Read Aloud</>)}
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

export default Stories;
