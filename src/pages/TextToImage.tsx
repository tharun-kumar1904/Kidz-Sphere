
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import DashboardSidebar from "@/components/DashboardSidebar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Image, Wand, Loader2, AlertTriangle, ShieldCheck } from "lucide-react";
import { generateImageFromText } from "@/lib/api";

const TextToImage = () => {
  const { toast } = useToast();
  const [prompt, setPrompt] = useState("");
  const [generatedImage, setGeneratedImage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setIsLoading(true);
    setGeneratedImage("");

    try {
      const data = await generateImageFromText(prompt.trim());
      setGeneratedImage(data.imageUrl);
      toast({ title: "Image Generated! 🎨", description: `Created an AI image for "${prompt}"` });
    } catch (error: any) {
      toast({
        title: "Oops!",
        description: error.message || "Could not generate image. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const quickPrompts = ["A happy cat", "A red apple", "A blue butterfly", "A rainbow", "A friendly robot", "A magical castle"];

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-kidz-background">
      <DashboardSidebar />

      <main className="flex-1 p-4 lg:p-8 pt-16 lg:pt-8">
        <div className="kidz-container">
          <header className="mb-8">
            <h1 className="text-3xl font-bold mb-2 flex items-center">
              <Image className="mr-2 h-8 w-8 text-kidz-primary" />
              Text to Image Magic
            </h1>
            <p className="text-gray-600">
              Type what you want to see, and AI will create it for you! ✨
            </p>
          </header>

          <div className="kidz-card border-kidz-primary mb-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="prompt" className="block text-lg font-medium mb-2">
                  What would you like to see?
                </label>
                <div className="flex gap-2">
                  <Input
                    id="prompt"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Type something like 'a happy dog playing in a park'"
                    className="text-base"
                    disabled={isLoading}
                  />
                  <Button
                    type="submit"
                    className="bg-kidz-primary hover:bg-kidz-dark flex-shrink-0"
                    disabled={isLoading || !prompt.trim()}
                  >
                    {isLoading ? (
                      <span className="flex items-center">
                        <Loader2 className="animate-spin mr-2 h-4 w-4" /> Creating...
                      </span>
                    ) : (
                      <span className="flex items-center">
                        <Wand className="mr-2 h-4 w-4" /> Create Image
                      </span>
                    )}
                  </Button>
                </div>
              </div>

              {/* Quick prompt suggestions */}
              <div>
                <p className="text-sm text-gray-500 mb-2">Quick ideas:</p>
                <div className="flex flex-wrap gap-2">
                  {quickPrompts.map((qp) => (
                    <Button
                      key={qp}
                      type="button"
                      variant="outline"
                      size="sm"
                      className="bg-white hover:bg-kidz-light border-kidz-light"
                      onClick={() => { setPrompt(qp); }}
                      disabled={isLoading}
                    >
                      {qp}
                    </Button>
                  ))}
                </div>
              </div>
            </form>
          </div>

          <div className="kidz-card">
            <h2 className="text-xl font-bold mb-4">Your AI-Generated Image</h2>

            {isLoading ? (
              <div className="bg-gray-50 rounded-lg p-16 text-center">
                <Loader2 className="h-12 w-12 animate-spin text-kidz-primary mx-auto mb-4" />
                <p className="text-lg text-gray-600">AI is creating your image...</p>
                <p className="text-sm text-gray-400 mt-2">This may take 10-30 seconds ✨</p>
              </div>
            ) : generatedImage ? (
              <div className="bg-white p-3 rounded-lg shadow-sm border border-gray-100">
                <img
                  src={generatedImage}
                  alt={prompt}
                  className="mx-auto rounded-md max-h-[500px] object-contain"
                />
                <p className="text-center mt-3 text-gray-600 italic">"{prompt}"</p>
              </div>
            ) : (
              <div className="bg-gray-50 rounded-lg p-10 text-center">
                <Image className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">Your AI image will appear here!</p>
                <p className="text-sm text-gray-400 mt-2">Type something above and click "Create Image"</p>
              </div>
            )}
          </div>

          <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-100">
            <h3 className="text-lg font-medium flex items-center text-blue-700 mb-2">
              <ShieldCheck className="h-5 w-5 mr-2" />
              Safe & Fun
            </h3>
            <ul className="list-disc pl-5 space-y-1 text-blue-600">
              <li>All images are generated using AI with child-safe filters</li>
              <li>Try describing animals, objects, scenes, or characters</li>
              <li>Be creative — "A purple dinosaur riding a skateboard" works!</li>
              <li>Every image is unique and created just for you</li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
};

export default TextToImage;
