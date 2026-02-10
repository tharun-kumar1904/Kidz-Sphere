
import React, { useRef, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Wand, Trash2, Download, Palette } from "lucide-react";
import { generateImageFromDrawing } from "@/lib/api";

interface DrawingCanvasProps {
  width?: number;
  height?: number;
}

const COLORS = [
  "#000000", "#FF0000", "#FF6B00", "#FFD700", "#00CC00",
  "#0066FF", "#9933FF", "#FF69B4", "#8B4513", "#FFFFFF",
];

const DrawingCanvas: React.FC<DrawingCanvasProps> = ({ width = 600, height = 400 }) => {
  const { toast } = useToast();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentColor, setCurrentColor] = useState("#000000");
  const [brushSize, setBrushSize] = useState(4);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiImage, setAiImage] = useState("");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }, []);

  const getCanvasCoords = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    if ("touches" in e) {
      return {
        x: (e.touches[0].clientX - rect.left) * scaleX,
        y: (e.touches[0].clientY - rect.top) * scaleY,
      };
    }
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    setIsDrawing(true);
    const { x, y } = getCanvasCoords(e);
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = currentColor;
    ctx.lineWidth = brushSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    if (!isDrawing) return;
    const { x, y } = getCanvasCoords(e);
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => setIsDrawing(false);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    setAiImage("");
  };

  const generateAiImage = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dataUrl = canvas.toDataURL("image/png");
    setIsGenerating(true);

    try {
      const data = await generateImageFromDrawing(dataUrl, "A child's drawing");
      setAiImage(data.imageUrl);
      toast({ title: "AI Image Generated! 🎨", description: "Your drawing has been transformed!" });
    } catch (error: any) {
      toast({ title: "Oops!", description: error.message || "Could not generate AI image.", variant: "destructive" });
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadDrawing = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = "my-drawing.png";
    link.href = canvas.toDataURL();
    link.click();
  };

  return (
    <div className="kidz-card border-kidz-secondary">
      <div className="flex items-center mb-4">
        <div className="bg-kidz-light p-3 rounded-full">
          <Palette className="h-6 w-6 text-kidz-dark" />
        </div>
        <h3 className="text-xl font-bold ml-3">Drawing Canvas</h3>
      </div>

      {/* Color picker */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <span className="text-sm font-medium mr-2">Colors:</span>
        {COLORS.map((color) => (
          <button
            key={color}
            onClick={() => setCurrentColor(color)}
            className={`w-8 h-8 rounded-full border-2 transition-transform ${currentColor === color ? "border-gray-800 scale-125" : "border-gray-300"
              }`}
            style={{ backgroundColor: color }}
          />
        ))}
        <span className="text-sm font-medium ml-4">Size:</span>
        <input
          type="range"
          min={1}
          max={20}
          value={brushSize}
          onChange={(e) => setBrushSize(Number(e.target.value))}
          className="w-24"
        />
      </div>

      {/* Canvas */}
      <div className="flex flex-col lg:flex-row gap-6">
        <div className="flex-1">
          <div className="bg-white rounded-lg border-2 border-gray-200 overflow-hidden">
            <canvas
              ref={canvasRef}
              width={width}
              height={height}
              className="w-full cursor-crosshair touch-none"
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
            />
          </div>

          <div className="flex flex-wrap gap-2 mt-3">
            <Button onClick={clearCanvas} variant="outline" className="border-red-300 text-red-600 hover:bg-red-50">
              <Trash2 className="mr-2 h-4 w-4" /> Clear
            </Button>
            <Button onClick={downloadDrawing} variant="outline" className="border-kidz-primary">
              <Download className="mr-2 h-4 w-4" /> Download
            </Button>
            <Button onClick={generateAiImage} disabled={isGenerating} className="bg-kidz-primary hover:bg-kidz-dark ml-auto">
              {isGenerating ? (
                <><Loader2 className="animate-spin mr-2 h-4 w-4" /> AI is Enhancing...</>
              ) : (
                <><Wand className="mr-2 h-4 w-4" /> Transform with AI</>
              )}
            </Button>
          </div>
        </div>

        {/* AI enhanced image */}
        {(aiImage || isGenerating) && (
          <div className="flex-1">
            <h4 className="text-lg font-medium mb-2">AI Enhanced Version</h4>
            <div className="bg-gray-50 rounded-lg border-2 border-gray-200 flex items-center justify-center" style={{ minHeight: height }}>
              {isGenerating ? (
                <div className="text-center p-8">
                  <Loader2 className="h-10 w-10 animate-spin text-kidz-primary mx-auto mb-3" />
                  <p>AI is transforming your drawing...</p>
                  <p className="text-sm text-gray-400 mt-1">This may take 10-30 seconds</p>
                </div>
              ) : aiImage ? (
                <img src={aiImage} alt="AI enhanced drawing" className="max-w-full rounded-lg" />
              ) : null}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DrawingCanvas;
