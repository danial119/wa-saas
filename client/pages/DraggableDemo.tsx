import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Separator } from '../components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import DraggableDemo, { 
  DraggableCard, 
  DraggableBadge, 
  FloatingAction,
  MouseFollowerCursor 
} from '../components/ui/SmoothDraggableElements';
import { DraggableFloatingComponent } from '../components/ui/DraggableFloatingComponent';
import { 
  MousePointer2, 
  Sparkles, 
  Zap, 
  Heart, 
  Star, 
  Flame,
  Move,
  Hand,
  ArrowLeft,
  Play,
  Pause,
  RotateCcw
} from 'lucide-react';

const DraggableDemoPage: React.FC = () => {
  const [mouseFollowerActive, setMouseFollowerActive] = useState(false);
  const [floatingElementsActive, setFloatingElementsActive] = useState(false);
  const [animationSpeed, setAnimationSpeed] = useState(1);
  const [dragCount, setDragCount] = useState(0);

  // Auto-floating elements demo
  const [floatingElements, setFloatingElements] = useState<Array<{
    id: string;
    x: number;
    y: number;
    icon: React.ReactNode;
    color: string;
  }>>([]);

  useEffect(() => {
    if (floatingElementsActive) {
      const elements = [
        { icon: <Sparkles className="w-4 h-4" />, color: 'bg-blue-500' },
        { icon: <Star className="w-4 h-4" />, color: 'bg-yellow-500' },
        { icon: <Heart className="w-4 h-4" />, color: 'bg-red-500' },
        { icon: <Zap className="w-4 h-4" />, color: 'bg-purple-500' },
        { icon: <Flame className="w-4 h-4" />, color: 'bg-orange-500' },
      ].map((el, i) => ({
        id: `floating-${i}`,
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        ...el,
      }));

      setFloatingElements(elements);

      const interval = setInterval(() => {
        setFloatingElements(prev => prev.map(el => ({
          ...el,
          x: Math.random() * window.innerWidth,
          y: Math.random() * window.innerHeight,
        })));
      }, 3000 / animationSpeed);

      return () => clearInterval(interval);
    } else {
      setFloatingElements([]);
    }
  }, [floatingElementsActive, animationSpeed]);

  const handleDragEnd = (position: { x: number; y: number }) => {
    setDragCount(prev => prev + 1);
  };

  const resetDemo = () => {
    setDragCount(0);
    setMouseFollowerActive(false);
    setFloatingElementsActive(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
            Smooth Draggable Components Demo
          </h1>
          <p className="text-lg text-muted-foreground mb-6">
            Komponen draggable yang smooth mengikuti tetikus dengan animasi yang cantik
          </p>
          
          {/* Stats */}
          <div className="flex justify-center gap-4 mb-6">
            <Badge variant="outline" className="px-4 py-2">
              <Move className="w-4 h-4 mr-2" />
              Drags: {dragCount}
            </Badge>
            <Badge variant={mouseFollowerActive ? 'default' : 'secondary'} className="px-4 py-2">
              <MousePointer2 className="w-4 h-4 mr-2" />
              Mouse Follower: {mouseFollowerActive ? 'Active' : 'Inactive'}
            </Badge>
            <Badge variant={floatingElementsActive ? 'default' : 'secondary'} className="px-4 py-2">
              <Sparkles className="w-4 h-4 mr-2" />
              Floating: {floatingElementsActive ? 'Active' : 'Inactive'}
            </Badge>
          </div>

          {/* Controls */}
          <div className="flex justify-center gap-3 mb-8">
            <Button
              variant={mouseFollowerActive ? 'default' : 'outline'}
              onClick={() => setMouseFollowerActive(!mouseFollowerActive)}
              className="gap-2"
            >
              <MousePointer2 className="w-4 h-4" />
              {mouseFollowerActive ? 'Disable' : 'Enable'} Mouse Follower
            </Button>
            
            <Button
              variant={floatingElementsActive ? 'default' : 'outline'}
              onClick={() => setFloatingElementsActive(!floatingElementsActive)}
              className="gap-2"
            >
              {floatingElementsActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {floatingElementsActive ? 'Stop' : 'Start'} Floating Elements
            </Button>
            
            <Button variant="outline" onClick={resetDemo} className="gap-2">
              <RotateCcw className="w-4 h-4" />
              Reset Demo
            </Button>
          </div>
        </motion.div>

        {/* Demo Tabs */}
        <Tabs defaultValue="components" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="components">Draggable Components</TabsTrigger>
            <TabsTrigger value="interactive">Interactive Demo</TabsTrigger>
            <TabsTrigger value="custom">Custom Examples</TabsTrigger>
          </TabsList>

          {/* Components Tab */}
          <TabsContent value="components" className="mt-6">
            <DraggableDemo />
          </TabsContent>

          {/* Interactive Demo Tab */}
          <TabsContent value="interactive" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* Live Playground */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Hand className="w-5 h-5" />
                    Live Playground
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Seret komponen-komponen di bawah untuk melihat smooth animation:
                  </p>
                  
                  <div className="space-y-3">
                    <DraggableCard
                      title="Smooth Card"
                      content="Seret saya untuk melihat animasi smooth!"
                      onDragEnd={handleDragEnd}
                    />
                    
                    <div className="flex flex-wrap gap-2">
                      <DraggableBadge
                        text="Drag Me"
                        icon={<MousePointer2 className="w-3 h-3" />}
                        onDragEnd={handleDragEnd}
                      />
                      <DraggableBadge
                        text="Smooth"
                        variant="secondary"
                        icon={<Sparkles className="w-3 h-3" />}
                        onDragEnd={handleDragEnd}
                      />
                      <DraggableBadge
                        text="Animation"
                        variant="outline"
                        icon={<Zap className="w-3 h-3" />}
                        onDragEnd={handleDragEnd}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Animation Controls */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5" />
                    Animation Controls
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Animation Speed: {animationSpeed}x
                    </label>
                    <input
                      type="range"
                      min="0.5"
                      max="3"
                      step="0.5"
                      value={animationSpeed}
                      onChange={(e) => setAnimationSpeed(Number(e.target.value))}
                      className="w-full"
                    />
                  </div>
                  
                  <Separator />
                  
                  <div className="space-y-2">
                    <FloatingAction
                      icon={<Heart className="w-4 h-4" />}
                      label="Like Animation"
                      onClick={() => alert('Animation liked! 💖')}
                    />
                    <FloatingAction
                      icon={<Star className="w-4 h-4" />}
                      label="Rate Demo"
                      onClick={() => alert('Demo rated! ⭐')}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Custom Examples Tab */}
          <TabsContent value="custom" className="mt-6">
            <div className="space-y-6">
              
              {/* Custom Draggable Examples */}
              <Card>
                <CardHeader>
                  <CardTitle>Custom Draggable Examples</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    
                    {/* File Card */}
                    <motion.div
                      className="p-4 border-2 border-dashed border-blue-300 rounded-lg bg-blue-50 cursor-grab active:cursor-grabbing"
                      drag
                      dragConstraints={{ left: 0, right: 300, top: 0, bottom: 200 }}
                      whileDrag={{ scale: 1.1, rotate: 5 }}
                      dragElastic={0.2}
                    >
                      <div className="text-center">
                        <div className="w-12 h-12 bg-blue-500 rounded-lg mx-auto mb-2 flex items-center justify-center">
                          <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <p className="text-sm font-medium">Draggable File</p>
                        <p className="text-xs text-muted-foreground">Constrained drag</p>
                      </div>
                    </motion.div>

                    {/* Elastic Card */}
                    <motion.div
                      className="p-4 border-2 border-dashed border-green-300 rounded-lg bg-green-50 cursor-grab active:cursor-grabbing"
                      drag
                      dragElastic={0.8}
                      whileDrag={{ scale: 1.2 }}
                    >
                      <div className="text-center">
                        <div className="w-12 h-12 bg-green-500 rounded-lg mx-auto mb-2 flex items-center justify-center">
                          <Zap className="w-6 h-6 text-white" />
                        </div>
                        <p className="text-sm font-medium">Elastic Drag</p>
                        <p className="text-xs text-muted-foreground">High elasticity</p>
                      </div>
                    </motion.div>

                    {/* Rotation Card */}
                    <motion.div
                      className="p-4 border-2 border-dashed border-purple-300 rounded-lg bg-purple-50 cursor-grab active:cursor-grabbing"
                      drag
                      whileDrag={{ scale: 1.1, rotate: 15 }}
                      dragElastic={0.3}
                    >
                      <div className="text-center">
                        <div className="w-12 h-12 bg-purple-500 rounded-lg mx-auto mb-2 flex items-center justify-center">
                          <Star className="w-6 h-6 text-white" />
                        </div>
                        <p className="text-sm font-medium">Rotation Drag</p>
                        <p className="text-xs text-muted-foreground">Rotates while dragging</p>
                      </div>
                    </motion.div>
                  </div>
                </CardContent>
              </Card>

              {/* Usage Instructions */}
              <Card>
                <CardHeader>
                  <CardTitle>Cara Penggunaan</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-sm max-w-none">
                    <h4>Import Komponen:</h4>
                    <pre className="bg-muted p-3 rounded text-xs overflow-x-auto">
{`import { 
  DraggableFloatingComponent, 
  SmoothDraggable,
  useDraggableFloating 
} from '@/components/ui/DraggableFloatingComponent';`}
                    </pre>
                    
                    <h4>Contoh Penggunaan:</h4>
                    <pre className="bg-muted p-3 rounded text-xs overflow-x-auto">
{`<SmoothDraggable onDragEnd={(pos) => console.log(pos)}>
  <div>Drag me!</div>
</SmoothDraggable>`}
                    </pre>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Floating Elements */}
        <AnimatePresence>
          {floatingElements.map((element) => (
            <motion.div
              key={element.id}
              className={`fixed w-8 h-8 ${element.color} text-white rounded-full flex items-center justify-center shadow-lg pointer-events-none z-50`}
              initial={{ 
                x: element.x, 
                y: element.y, 
                opacity: 0, 
                scale: 0 
              }}
              animate={{ 
                x: element.x, 
                y: element.y, 
                opacity: 1, 
                scale: 1 
              }}
              exit={{ 
                opacity: 0, 
                scale: 0 
              }}
              transition={{
                type: "spring",
                stiffness: 200,
                damping: 20,
                duration: 1.5 / animationSpeed,
              }}
            >
              {element.icon}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Mouse Follower */}
        <MouseFollowerCursor 
          isActive={mouseFollowerActive}
          content={<Flame className="w-4 h-4" />}
        />

        {/* Back Button */}
        <motion.div
          className="fixed bottom-6 left-6"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Button
            variant="outline"
            onClick={() => window.history.back()}
            className="gap-2 shadow-lg"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali
          </Button>
        </motion.div>
      </div>
    </div>
  );
};

export default DraggableDemoPage;
