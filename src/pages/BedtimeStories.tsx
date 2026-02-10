
import { useState } from "react";
import DashboardSidebar from "@/components/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Moon, Star, MapPin, Sparkles, BookOpen, Volume2, Pause, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { generateBedtimeStory } from "@/lib/api";

const characters = [
  "Dragon", "Princess", "Pirate", "Unicorn", "Robot",
  "Dinosaur", "Fairy", "Astronaut", "Mermaid", "Superhero",
];

const places = [
  "Castle", "Moon", "Ocean", "Jungle", "Space Station",
  "Underwater City", "Mountain", "Cloud Kingdom", "Desert Island", "Magical Forest",
];

const objects = [
  "Magic Wand", "Treasure Map", "Ice Cream", "Flying Carpet",
  "Talking Book", "Time Machine", "Magic Seeds", "Crystal Ball",
  "Rainbow Potion", "Glowing Lantern",
];

const BedtimeStories = () => {
  const { toast } = useToast();
  const [selectedCharacter, setSelectedCharacter] = useState("");
  const [selectedPlace, setSelectedPlace] = useState("");
  const [selectedObject, setSelectedObject] = useState("");
  const [customCharacter, setCustomCharacter] = useState("");
  const [customPlace, setCustomPlace] = useState("");
  const [customObject, setCustomObject] = useState("");
  const [generatedStory, setGeneratedStory] = useState<{ title: string; content: string } | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const handleCharacterSelect = (character: string) => {
    setSelectedCharacter(character === selectedCharacter ? "" : character);
    if (character !== selectedCharacter) setCustomCharacter("");
  };

  const handlePlaceSelect = (place: string) => {
    setSelectedPlace(place === selectedPlace ? "" : place);
    if (place !== selectedPlace) setCustomPlace("");
  };

  const handleObjectSelect = (object: string) => {
    setSelectedObject(object === selectedObject ? "" : object);
    if (object !== selectedObject) setCustomObject("");
  };

  const handleGenerateStory = async () => {
    const finalCharacter = customCharacter || selectedCharacter;
    const finalPlace = customPlace || selectedPlace;
    const finalObject = customObject || selectedObject;

    if (!finalCharacter || !finalPlace || !finalObject) {
      toast({ title: "Missing Elements", description: "Please select or enter all three story elements!", variant: "destructive" });
      return;
    }

    setIsGenerating(true);

    try {
      const data = await generateBedtimeStory(finalCharacter, finalPlace, finalObject);
      setGeneratedStory(data.story);
      toast({ title: "Story Created! ✨", description: "Your custom bedtime story is ready." });
    } catch (error: any) {
      toast({ title: "Oops!", description: error.message || "Could not generate story. Try again!", variant: "destructive" });
    } finally {
      setIsGenerating(false);
    }
  };

  const toggleSpeech = () => {
    if (!generatedStory) return;

    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(generatedStory.content);
    utterance.rate = 0.85;
    utterance.pitch = 1.1;
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find(v => v.name.includes("Female")) || voices[0];
    if (voice) utterance.voice = voice;
    utterance.onend = () => setIsPlaying(false);

    window.speechSynthesis.speak(utterance);
    setIsPlaying(true);
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-kidz-background">
      <DashboardSidebar />

      <main className="flex-1 p-4 lg:p-8 pt-16 lg:pt-8">
        <div className="kidz-container">
          <header className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Bedtime Story Mixer</h1>
            <p className="text-gray-600">Mix 3 elements to create a magical AI bedtime story!</p>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="kidz-card border-kidz-primary">
              <div className="flex items-center mb-6">
                <div className="bg-kidz-light p-3 rounded-full"><Moon className="h-6 w-6 text-kidz-dark" /></div>
                <h3 className="text-xl font-bold ml-3">Create Your Story</h3>
              </div>

              <div className="space-y-6">
                {/* Character */}
                <div>
                  <Label className="text-lg font-semibold mb-2 block">1. Choose a Character</Label>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {characters.map(c => (
                      <Button key={c} variant={selectedCharacter === c ? "default" : "outline"} onClick={() => handleCharacterSelect(c)} className="mb-2">{c}</Button>
                    ))}
                  </div>
                  <Input placeholder="Or type your own character..." value={customCharacter} onChange={e => { setCustomCharacter(e.target.value); setSelectedCharacter(""); }} />
                </div>

                {/* Place */}
                <div>
                  <Label className="text-lg font-semibold mb-2 block">2. Choose a Place</Label>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {places.map(p => (
                      <Button key={p} variant={selectedPlace === p ? "default" : "outline"} onClick={() => handlePlaceSelect(p)} className="mb-2"><MapPin className="h-4 w-4 mr-1" />{p}</Button>
                    ))}
                  </div>
                  <Input placeholder="Or type your own place..." value={customPlace} onChange={e => { setCustomPlace(e.target.value); setSelectedPlace(""); }} />
                </div>

                {/* Object */}
                <div>
                  <Label className="text-lg font-semibold mb-2 block">3. Choose an Object</Label>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {objects.map(o => (
                      <Button key={o} variant={selectedObject === o ? "default" : "outline"} onClick={() => handleObjectSelect(o)} className="mb-2"><Star className="h-4 w-4 mr-1" />{o}</Button>
                    ))}
                  </div>
                  <Input placeholder="Or type your own object..." value={customObject} onChange={e => { setCustomObject(e.target.value); setSelectedObject(""); }} />
                </div>

                <Button onClick={handleGenerateStory} disabled={isGenerating} className="w-full mt-4 bg-kidz-primary hover:bg-kidz-dark">
                  {isGenerating ? (<><Loader2 className="animate-spin mr-2 h-4 w-4" /> AI is Writing Your Story...</>) : (<><Sparkles className="mr-2 h-4 w-4" /> Generate Bedtime Story</>)}
                </Button>
              </div>
            </div>

            {/* Story Display */}
            <div className="kidz-card border-kidz-secondary">
              <div className="flex items-center mb-4">
                <div className="bg-kidz-light p-3 rounded-full"><BookOpen className="h-6 w-6 text-kidz-dark" /></div>
                <h3 className="text-xl font-bold ml-3">Your Bedtime Story</h3>
              </div>

              <div className="bg-kidz-light/30 rounded-lg p-6 prose max-w-none min-h-[400px] overflow-y-auto">
                {isGenerating ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <Loader2 className="animate-spin h-8 w-8 text-kidz-primary mx-auto mb-4" />
                      <p className="text-lg">AI is crafting your magical story...</p>
                      <p className="text-sm text-gray-400 mt-1">This uses real AI — every story is unique! ✨</p>
                    </div>
                  </div>
                ) : generatedStory ? (
                  <div>
                    <h4 className="text-xl font-bold text-kidz-primary mb-4">{generatedStory.title}</h4>
                    <div className="whitespace-pre-wrap text-lg">{generatedStory.content}</div>
                    <div className="mt-6 text-center">
                      <Button onClick={toggleSpeech} className={`px-6 ${isPlaying ? "bg-amber-500 hover:bg-amber-600" : "bg-kidz-secondary hover:bg-kidz-accent"}`}>
                        {isPlaying ? (<><Pause className="mr-2 h-4 w-4" /> Stop Narration</>) : (<><Volume2 className="mr-2 h-4 w-4" /> Read Aloud</>)}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center text-gray-500">
                      <Star className="mx-auto h-12 w-12 mb-4 text-kidz-secondary/50" />
                      <p className="text-lg">Your story will appear here</p>
                      <p className="text-sm mt-2">Choose your elements and click "Generate Bedtime Story"</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default BedtimeStories;
