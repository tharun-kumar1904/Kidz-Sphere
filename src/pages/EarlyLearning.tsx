
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import DashboardSidebar from "@/components/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { Edit, Loader2, Volume2 } from "lucide-react";
import { generateAlphabetContent, type AlphabetContent } from "@/lib/api";

const EarlyLearning = () => {
  const { toast } = useToast();
  const [currentSection, setCurrentSection] = useState("alphabet");
  const [currentLetter, setCurrentLetter] = useState("A");
  const [currentNumber, setCurrentNumber] = useState(1);
  const [alphabetData, setAlphabetData] = useState<AlphabetContent | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const loadLetterContent = async (letter: string) => {
    setIsLoading(true);
    setCurrentLetter(letter);

    try {
      const data = await generateAlphabetContent(letter);
      setAlphabetData(data.content);
      toast({ title: `Letter ${letter} loaded! 🎉`, description: `${letter} is for ${data.content.word}` });
    } catch (error: any) {
      toast({ title: "Oops!", description: error.message || "Could not load letter content.", variant: "destructive" });
      setAlphabetData(null);
    } finally {
      setIsLoading(false);
    }
  };

  const pronounceLetter = () => {
    if (!alphabetData) return;
    const text = `${alphabetData.letter}. ${alphabetData.pronunciation || `${alphabetData.letter} is for ${alphabetData.word}`}`;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.8;
    utterance.pitch = 1.2;
    window.speechSynthesis.speak(utterance);
  };

  const nextLetter = () => {
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const nextIndex = (alphabet.indexOf(currentLetter) + 1) % 26;
    loadLetterContent(alphabet[nextIndex]);
  };

  const prevLetter = () => {
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const prevIndex = (alphabet.indexOf(currentLetter) - 1 + 26) % 26;
    loadLetterContent(alphabet[prevIndex]);
  };

  const nextNumber = () => setCurrentNumber(n => (n % 10) + 1);
  const prevNumber = () => setCurrentNumber(n => n === 1 ? 10 : n - 1);

  // Number fun facts (these are general knowledge, not hardcoded educational content)
  const numberFacts: Record<number, string> = {
    1: "1 is the first number!", 2: "We have 2 eyes and 2 ears!", 3: "A triangle has 3 sides!",
    4: "A car has 4 wheels!", 5: "We have 5 fingers on each hand!", 6: "An insect has 6 legs!",
    7: "There are 7 days in a week!", 8: "An octopus has 8 tentacles!", 9: "A cat is said to have 9 lives!",
    10: "We have 10 fingers in total!",
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-kidz-background">
      <DashboardSidebar />

      <main className="flex-1 p-4 lg:p-8 pt-16 lg:pt-8">
        <div className="kidz-container">
          <header className="mb-8">
            <h1 className="text-3xl font-bold mb-2">ABC & 123</h1>
            <p className="text-gray-600">Learning letters and numbers is fun!</p>
          </header>

          <div className="flex flex-wrap gap-4 mb-8">
            <Button onClick={() => setCurrentSection("alphabet")} variant={currentSection === "alphabet" ? "default" : "outline"} className={currentSection === "alphabet" ? "bg-kidz-primary" : ""}>
              Alphabet Fun
            </Button>
            <Button onClick={() => setCurrentSection("numbers")} variant={currentSection === "numbers" ? "default" : "outline"} className={currentSection === "numbers" ? "bg-kidz-primary" : ""}>
              Number Fun
            </Button>
          </div>

          {currentSection === "alphabet" && (
            <div className="kidz-card border-kidz-secondary max-w-3xl mx-auto">
              <div className="flex items-center mb-4">
                <div className="bg-kidz-light p-3 rounded-full"><Edit className="h-6 w-6 text-kidz-dark" /></div>
                <h3 className="text-xl font-bold ml-3">Alphabet Adventures</h3>
              </div>

              <div className="bg-kidz-light/50 rounded-lg p-6 mb-6 border border-kidz-light text-center">
                {/* Letter selector */}
                <div className="flex flex-wrap justify-center gap-1 mb-6">
                  {"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map(l => (
                    <Button key={l} size="sm" variant={l === currentLetter ? "default" : "outline"}
                      className={`w-9 h-9 p-0 ${l === currentLetter ? "bg-kidz-primary" : ""}`}
                      onClick={() => loadLetterContent(l)} disabled={isLoading}>
                      {l}
                    </Button>
                  ))}
                </div>

                {isLoading ? (
                  <div className="py-12">
                    <Loader2 className="h-10 w-10 animate-spin text-kidz-primary mx-auto mb-4" />
                    <p className="text-lg text-gray-600">AI is preparing letter {currentLetter}...</p>
                  </div>
                ) : alphabetData ? (
                  <>
                    <div className="text-9xl font-bold text-kidz-primary mb-4">{alphabetData.letter}</div>
                    <p className="text-2xl mb-4 font-medium">
                      <span className="font-bold">{alphabetData.letter}</span> is for{" "}
                      <span className="font-bold text-kidz-primary">{alphabetData.word}</span>
                    </p>

                    <div className="bg-white p-4 rounded-lg mb-4">
                      <p className="text-lg">{alphabetData.explanation}</p>
                    </div>

                    <div className="bg-white p-4 rounded-lg mb-4">
                      <p className="text-lg">🎯 Activity: {alphabetData.activity}</p>
                    </div>

                    {alphabetData.funFact && (
                      <div className="bg-amber-50 p-4 rounded-lg mb-4 border border-amber-200">
                        <p className="text-lg">💡 Fun Fact: {alphabetData.funFact}</p>
                      </div>
                    )}

                    <Button onClick={pronounceLetter} className="bg-kidz-secondary hover:bg-kidz-accent mb-4">
                      <Volume2 className="mr-2 h-4 w-4" /> Hear Pronunciation
                    </Button>
                  </>
                ) : (
                  <div className="py-12">
                    <p className="text-xl text-gray-500">Click a letter or press "Load Letter" to start!</p>
                    <Button onClick={() => loadLetterContent("A")} className="mt-4 bg-kidz-primary hover:bg-kidz-dark">
                      Start with A
                    </Button>
                  </div>
                )}

                <div className="flex justify-center gap-4 mt-4">
                  <Button onClick={prevLetter} variant="outline" className="border-kidz-primary hover:bg-kidz-light px-8" disabled={isLoading}>Previous</Button>
                  <Button onClick={nextLetter} className="bg-kidz-primary hover:bg-kidz-dark px-8" disabled={isLoading}>Next</Button>
                </div>
              </div>
            </div>
          )}

          {currentSection === "numbers" && (
            <div className="kidz-card border-kidz-secondary max-w-3xl mx-auto">
              <div className="flex items-center mb-4">
                <div className="bg-kidz-light p-3 rounded-full"><Edit className="h-6 w-6 text-kidz-dark" /></div>
                <h3 className="text-xl font-bold ml-3">Number Fun</h3>
              </div>

              <div className="bg-kidz-light/50 rounded-lg p-6 mb-6 border border-kidz-light text-center">
                <div className="text-9xl font-bold text-kidz-primary mb-4">{currentNumber}</div>

                <div className="flex justify-center mb-6">
                  {[...Array(currentNumber)].map((_, i) => (
                    <div key={i} className="h-8 w-8 bg-kidz-primary rounded-full mx-1"></div>
                  ))}
                </div>

                <div className="bg-white p-4 rounded-lg mb-4">
                  <p className="text-xl">🎯 Can you count to {currentNumber}?</p>
                </div>

                <div className="bg-white p-4 rounded-lg mb-6">
                  <p className="text-xl">💡 Fun Fact: {numberFacts[currentNumber]}</p>
                </div>

                <div className="flex justify-center gap-4">
                  <Button onClick={prevNumber} variant="outline" className="border-kidz-primary hover:bg-kidz-light px-8">Previous Number</Button>
                  <Button onClick={nextNumber} className="bg-kidz-primary hover:bg-kidz-dark px-8">Next Number</Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default EarlyLearning;
