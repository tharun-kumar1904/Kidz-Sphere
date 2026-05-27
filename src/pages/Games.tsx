
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import DashboardSidebar from "@/components/DashboardSidebar";
import { Button } from "@/components/ui/button";
import { Lightbulb, Loader2, Trophy, Star, RefreshCw, Volume2 } from "lucide-react";
import { generateQuiz, type QuizQuestion } from "@/lib/api";

const Games = () => {
  const { toast } = useToast();
  const [ageGroup, setAgeGroup] = useState("6-8");
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [score, setScore] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [showResult, setShowResult] = useState<"correct" | "wrong" | null>(null);

  const loadQuiz = async (group: string) => {
    setIsLoading(true);
    setAgeGroup(group);
    setScore(0);
    setCurrentIndex(0);
    setUserAnswer("");
    setIsFinished(false);
    setShowResult(null);

    try {
      const data = await generateQuiz(group, 5);
      setQuestions(data.quiz.questions);
      toast({ title: "Quiz Ready! 🧠", description: `${data.quiz.topic} — ${data.quiz.questions.length} questions. Good luck!` });
    } catch (error: any) {
      toast({ title: "Oops!", description: error.message || "Could not load quiz.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const readAloud = (text: string) => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.9;
        utterance.pitch = 1.1;
        window.speechSynthesis.speak(utterance);
    }
  };

  const nextQuestion = () => {
      setShowResult(null);
      setUserAnswer("");
      if (currentIndex + 1 >= questions.length) {
        setIsFinished(true);
      } else {
        setCurrentIndex(i => i + 1);
      }
  };

  const checkAnswer = () => {
    if (!questions[currentIndex]) return;

    const correct = String(userAnswer).trim().toLowerCase() === String(questions[currentIndex].answer).trim().toLowerCase();
    setShowResult(correct ? "correct" : "wrong");

    if (correct) {
      setScore(s => s + 1);
      toast({
        title: questions[currentIndex].encouragement || "Correct! 🎉",
        description: "Great job solving that one!",
      });

      // Move to next question after delay
      setTimeout(nextQuestion, 1500);
    } else {
      toast({
        title: "Not quite right",
        description: `Take a look at the explanation to see how it's done! 💪`,
        variant: "destructive",
      });
      
      // Optionally read explanation aloud automatically when they get it wrong
      if (questions[currentIndex].explanation) {
          readAloud(questions[currentIndex].explanation!);
      }
    }
  };

  const getEncouragement = () => {
    const pct = (score / questions.length) * 100;
    if (pct === 100) return "🏆 PERFECT SCORE! You're a math genius!";
    if (pct >= 80) return "🌟 Amazing! You're really good at math!";
    if (pct >= 60) return "👍 Good job! Keep practicing and you'll be even better!";
    return "💪 Nice try! Practice makes perfect — try again!";
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-screen bg-kidz-background">
      <DashboardSidebar />

      <main className="flex-1 p-4 lg:p-8 pt-16 lg:pt-8">
        <div className="kidz-container">
          <header className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Math Quiz Challenge</h1>
            <p className="text-gray-600">AI-generated math quizzes — every game is unique!</p>
          </header>

          {/* Age group selector */}
          <div className="flex flex-wrap gap-4 mb-8">
            {[
              { group: "3-5", label: "Ages 3-5 (Counting)", emoji: "🔢" },
              { group: "6-8", label: "Ages 6-8 (Add/Subtract)", emoji: "➕" },
              { group: "9-12", label: "Ages 9-12 (Multiply/Divide)", emoji: "✖️" },
            ].map(({ group, label, emoji }) => (
              <Button
                key={group}
                onClick={() => loadQuiz(group)}
                variant={ageGroup === group && questions.length > 0 ? "default" : "outline"}
                className={ageGroup === group && questions.length > 0 ? "bg-kidz-primary" : ""}
                disabled={isLoading}
              >
                {emoji} {label}
              </Button>
            ))}
          </div>

          <div className="kidz-card border-kidz-secondary max-w-3xl mx-auto">
            <div className="flex items-center mb-4">
              <div className="bg-kidz-light p-3 rounded-full">
                <Lightbulb className="h-6 w-6 text-kidz-dark" />
              </div>
              <h3 className="text-xl font-bold ml-3">Math Challenge</h3>
              {questions.length > 0 && !isFinished && (
                <span className="ml-auto text-sm text-gray-500">
                  Question {currentIndex + 1}/{questions.length} • Score: {score}
                </span>
              )}
            </div>

            <div className="bg-kidz-light/50 rounded-lg p-6 mb-6 border border-kidz-light text-center">
              {isLoading ? (
                <div className="py-12">
                  <Loader2 className="h-10 w-10 animate-spin text-kidz-primary mx-auto mb-4" />
                  <p className="text-lg">AI is creating your quiz...</p>
                </div>
              ) : isFinished ? (
                <div className="py-8">
                  <Trophy className="h-16 w-16 text-amber-500 mx-auto mb-4" />
                  <p className="text-3xl font-bold mb-2">Score: {score}/{questions.length}</p>
                  <p className="text-xl mb-6">{getEncouragement()}</p>
                  <div className="flex justify-center gap-4">
                    <Button onClick={() => loadQuiz(ageGroup)} className="bg-kidz-primary hover:bg-kidz-dark">
                      <RefreshCw className="mr-2 h-4 w-4" /> New Quiz
                    </Button>
                  </div>
                </div>
              ) : questions.length > 0 ? (
                <>
                  <div className="flex justify-center items-center gap-4 mb-8">
                    <p className="text-3xl font-bold">{questions[currentIndex].question}</p>
                    <Button variant="ghost" size="icon" onClick={() => readAloud(questions[currentIndex].question)} className="rounded-full flex-shrink-0 hover:bg-kidz-light">
                      <Volume2 className="h-6 w-6 text-kidz-primary" />
                    </Button>
                  </div>

                  {questions[currentIndex].hint && (
                    <p className="text-sm text-gray-500 mb-4">💡 Hint: {questions[currentIndex].hint}</p>
                  )}

                  <div className="max-w-xs mx-auto mb-6">
                    <input
                      type="text"
                      value={userAnswer}
                      onChange={(e) => setUserAnswer(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && checkAnswer()}
                      className={`w-full text-center text-2xl p-3 border rounded-md transition-colors ${showResult === "correct" ? "border-green-500 bg-green-50" :
                          showResult === "wrong" ? "border-red-500 bg-red-50" :
                            "border-gray-300"
                        }`}
                      placeholder="Your answer"
                      disabled={showResult !== null}
                    />
                  </div>

                  {showResult === "wrong" && questions[currentIndex].explanation && (
                    <div className="bg-red-50 border border-red-200 p-4 rounded-lg mb-6 text-left relative max-w-md mx-auto">
                      <h4 className="font-bold text-red-700 mb-1">Let's learn how:</h4>
                      <p className="text-red-600 pr-10">{questions[currentIndex].explanation}</p>
                      <Button variant="ghost" size="icon" onClick={() => readAloud(questions[currentIndex].explanation || "")} className="absolute right-2 top-2 rounded-full text-red-500 hover:text-red-700 hover:bg-red-100">
                        <Volume2 className="h-5 w-5" />
                      </Button>
                    </div>
                  )}

                  {!showResult || showResult === "correct" ? (
                      <Button onClick={checkAnswer} className="bg-kidz-primary hover:bg-kidz-dark mr-2" disabled={!userAnswer.trim() || showResult !== null}>
                        Check Answer
                      </Button>
                  ) : (
                      <Button onClick={nextQuestion} className="bg-kidz-secondary text-kidz-dark hover:bg-kidz-accent mr-2 border border-kidz-primary">
                        Next Question
                      </Button>
                  )}
                </>
              ) : (
                <div className="py-12">
                  <Star className="h-12 w-12 text-kidz-primary/40 mx-auto mb-4" />
                  <p className="text-xl text-gray-500 mb-4">Select your age group above to start a quiz!</p>
                  <p className="text-sm text-gray-400">Every quiz is uniquely generated by AI</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Games;
