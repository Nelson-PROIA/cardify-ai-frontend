"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, Sparkles, Mic, FileText, Zap, User, ChevronLeft, ChevronRight, Star } from "lucide-react";
import { useUser } from "@clerk/nextjs";
import { Header } from "@/components/header";
import { AnimatedStat } from "@/components/animated-stat";
import Link from "next/link";

const quickOptions = [
  {
    id: "fast-learning",
    title: "Fast learning",
    description: "5-10 cards for beginner",
    icon: Sparkles,
    params: { size: "small", difficulty: "beginner" }
  },
  {
    id: "deep-understanding", 
    title: "Deep understanding",
    description: "10-20 cards for intermediate",
    icon: Zap,
    params: { size: "medium", difficulty: "intermediate" }
  },
  {
    id: "challenging-mastery",
    title: "Challenging mastery",
    description: "20+ cards for advanced", 
    icon: FileText,
    params: { size: "large", difficulty: "advanced" }
  }
];

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [timeProgress, setTimeProgress] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [progressWidth, setProgressWidth] = useState(0);
  const startTimeRef = useRef<number>(Date.now());
  const pausedTimeRef = useRef<number>(0);
  const totalPausedTimeRef = useRef<number>(0);
  const [selectedOption, setSelectedOption] = useState("fast-learning");
  const [displayText, setDisplayText] = useState("");
  const [isTyping, setIsTyping] = useState(true);
  const typingRef = useRef(false);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const { isSignedIn, user, isLoaded } = useUser();

  // Typing animation
  useEffect(() => {
    if (typingRef.current) return; // Prevent multiple starts
    
    typingRef.current = true;
    setDisplayText(""); // Reset text
    setIsTyping(true); // Reset typing state
    
    const text = "Learn Anything. Anywhere.";
    let index = 0;
    
    const typeNextChar = () => {
      if (index < text.length) {
        const char = text[index];
        setDisplayText(prev => prev + char);
        index++;
        setTimeout(typeNextChar, 100 + Math.random() * 50);
      } else {
        setIsTyping(false);
      }
    };

    typeNextChar();
  }, []);

  const testimonials = [
    {
      name: "Sarah Chen",
      role: "Medical Student",
      content: "Cardify AI has revolutionized my study routine. The AI-generated flashcards are incredibly accurate and help me retain complex medical concepts much better than traditional methods.",
      rating: 5
    },
    {
      name: "Marcus Rodriguez",
      role: "Language Learner",
      content: "I've tried many language learning apps, but Cardify AI's ability to create contextual flashcards from conversations is game-changing. It's like having a personal tutor!",
      rating: 5
    },
    {
      name: "Dr. Emily Watson",
      role: "University Professor",
      content: "As an educator, I'm impressed by how Cardify AI adapts to different learning styles. My students are more engaged and their retention rates have improved significantly.",
      rating: 5
    },
    {
      name: "Alex Thompson",
      role: "Software Developer",
      content: "Learning new programming languages has never been easier. The AI understands code context and creates perfect flashcards for technical concepts.",
      rating: 5
    },
    {
      name: "Lisa Park",
      role: "Business Analyst",
      content: "The voice recording feature is incredible! I can record meetings and Cardify AI automatically creates flashcards from key points. It's saved me hours of manual note-taking.",
      rating: 5
    }
  ];

  // Combined auto-rotation and progress tracking
  useEffect(() => {
    if (isHovering) return; // Pause when hovering
    
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTimeRef.current - totalPausedTimeRef.current;
      const progress = Math.min((elapsed / 10000) * 100, 100);
      setProgressWidth(progress);
      
      // Check if we should switch cards
      if (elapsed >= 10000) {
        setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
        setProgressWidth(0); // Reset progress
        startTimeRef.current = Date.now(); // Reset start time
        totalPausedTimeRef.current = 0; // Reset paused time
      }
    }, 50); // Update every 50ms for smooth animation
    
    return () => clearInterval(interval);
  }, [currentTestimonial, testimonials.length, isHovering]);

  const handleTestimonialClick = (index: number) => {
    if (isTransitioning) return; // Prevent rapid clicking
    
    // Prevent clicking if it's the same card
    if (index === currentTestimonial) return;
    
    setIsTransitioning(true);
    setCurrentTestimonial(index);
    
    // Reset the auto-rotation timer
    setTimeProgress(0);
    startTimeRef.current = Date.now();
    totalPausedTimeRef.current = 0;
    
    setTimeout(() => {
      setIsTransitioning(false);
    }, 800);
  };

  const handleQuickGenerate = (params: any) => {
    if (!isSignedIn) {
      window.location.href = "/sign-in";
      return;
    }
    
    const searchParams = new URLSearchParams({
      prompt,
      ...params
    });
    window.location.href = `/generate?${searchParams.toString()}`;
  };

  const handleAdvancedGenerate = () => {
    if (!isSignedIn) {
      window.location.href = "/sign-in";
      return;
    }

    if (prompt.trim()) {
      const selectedOptionData = quickOptions.find(opt => opt.id === selectedOption);
      const searchParams = new URLSearchParams({ 
        prompt,
        ...selectedOptionData?.params 
      });
      window.location.href = `/generate?${searchParams.toString()}`;
    }
  };

  const handleCardFlip = (index: number) => {
    setFlippedCards(prev => 
      prev.includes(index) 
        ? prev.filter(i => i !== index)
        : [...prev, index]
    );
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600 mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Landing Header */}
      <div className="absolute top-0 left-0 right-0 z-50 flex items-center justify-between p-6">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
            <Sparkles className="h-6 w-6 text-white" />
          </div>
          <span className="font-semibold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent text-lg">
            Cardify AI
          </span>
        </Link>

        <div className="flex items-center gap-3">
          {isSignedIn ? (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 text-sm text-gray-700">
                <User className="h-4 w-4" />
                <span>Welcome, {user?.firstName || user?.emailAddresses[0]?.emailAddress}</span>
              </div>
              <Link href="/dashboard">
                <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 shadow-sm">
                  Dashboard
                </Button>
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/sign-in">
                <Button variant="ghost" className="text-gray-700 hover:text-purple-700">
                  Sign in
                </Button>
              </Link>
              <Link href="/sign-up">
                <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 shadow-sm">
                  Sign up
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Hero Section - Title and Options Together */}
      <div className="min-h-screen flex flex-col items-center justify-center px-4 pt-20">
        <div className="text-center mb-8">
                    <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-8 leading-normal md:leading-normal text-center">
            <span className="typing-animation">
              {displayText}
              <span className={`${isTyping ? 'opacity-100' : 'opacity-0'} transition-opacity duration-150`}>|</span>
            </span>
          </h1>
          
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
            Transform any topic into personalized flashcards with AI. From quick study sessions to comprehensive learning decks.
          </p>

          <div className="max-w-2xl mx-auto mb-3">
            <div className="relative">
              <Input
                type="text"
                placeholder="What would you like to learn?"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="h-14 text-lg px-6 pr-32 border-2 border-gray-200 focus:border-purple-500 focus:ring-purple-500 rounded-full shadow-lg"
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && prompt.trim()) {
                    handleAdvancedGenerate();
                  }
                }}
              />
              <Button
                onClick={handleAdvancedGenerate}
                disabled={!prompt.trim()}
                className="absolute right-2 top-2 h-10 px-6 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                Generate
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
            
            {/* Quick query suggestions */}
            <div className="flex flex-wrap justify-center gap-2 mt-4">
              {[
                { text: "French vocabulary", color: "bg-blue-100 text-blue-700 hover:bg-blue-200" },
                { text: "Chemistry formulas", color: "bg-green-100 text-green-700 hover:bg-green-200" },
                { text: "Programming concepts", color: "bg-purple-100 text-purple-700 hover:bg-purple-200" }
              ].map((suggestion, index) => (
                <button
                  key={index}
                  onClick={() => setPrompt(suggestion.text)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors duration-200 ${suggestion.color}`}
                >
                  {suggestion.text}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="w-full max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
            {quickOptions.map((option) => {
              const Icon = option.icon;
              const isSelected = selectedOption === option.id;
              return (
                <Card 
                  key={option.id}
                  className={`cursor-pointer transition-all duration-200 border-2 relative ${
                    isSelected 
                      ? 'border-purple-500 bg-purple-50 shadow-lg' 
                      : 'border-gray-200 hover:border-purple-200 hover:bg-purple-50/50'
                  }`}
                  onClick={() => setSelectedOption(option.id)}
                >
                  <div className={`absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center z-10 ${
                    isSelected 
                      ? 'bg-purple-500' 
                      : 'border-2 border-gray-300'
                  }`}>
                    {isSelected && (
                      <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                  <CardContent className="p-6 text-center">
                    <Icon className={`h-8 w-8 mx-auto mb-3 ${isSelected ? 'text-purple-600' : 'text-gray-600'}`} />
                    <h3 className={`font-semibold mb-2 ${isSelected ? 'text-purple-700' : 'text-gray-900'}`}>{option.title}</h3>
                    <p className="text-sm text-muted-foreground">{option.description}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        <div className="flex gap-4 justify-center mb-16">
          <Link href="/generate">
            <Button variant="outline" className="gap-2 border-purple-200 text-purple-700 hover:bg-purple-50">
              <FileText className="h-4 w-4" />
              Advanced deck builder
            </Button>
          </Link>
          <Link href="/record">
            <Button variant="outline" className="gap-2 border-purple-200 text-purple-700 hover:bg-purple-50">
              <Mic className="h-4 w-4" />
              Record and learn
            </Button>
          </Link>
        </div>
      </div>

      {/* Features Section */}
      <div className="min-h-screen bg-white flex items-center">
        <div className="container mx-auto px-4 py-20">
          <div className="text-center mb-20">
            <h2 className="text-4xl font-bold mb-4">Why choose Cardify AI?</h2>
            <p className="text-xl text-muted-foreground">Our AI-powered platform creates personalized learning experiences that adapt to your needs.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-20">
            <div className="text-center group">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-blue-200 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <Sparkles className="h-10 w-10 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-4">AI-powered generation</h3>
              <p className="text-muted-foreground leading-relaxed">Advanced AI creates contextually relevant flashcards from any topic, understanding context and relationships between concepts.</p>
            </div>
            
            <div className="text-center group">
              <div className="w-20 h-20 bg-gradient-to-br from-purple-100 to-purple-200 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <Mic className="h-10 w-10 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold mb-4">Voice recording</h3>
              <p className="text-muted-foreground leading-relaxed">Record lectures, conversations, or thoughts and convert them to flashcards with intelligent timestamp markers.</p>
            </div>
            
            <div className="text-center group">
              <div className="w-20 h-20 bg-gradient-to-br from-green-100 to-green-200 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <Zap className="h-10 w-10 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold mb-4">Smart learning</h3>
              <p className="text-muted-foreground leading-relaxed">Adaptive difficulty and personalized study paths for optimal retention using spaced repetition algorithms.</p>
            </div>
          </div>

          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-3xl p-12 mb-20">
            <div className="text-center mb-8">
              <h3 className="text-3xl font-bold mb-4">What makes us different?</h3>
              <p className="text-lg text-muted-foreground mb-6">Click on the cards to learn more about our features</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {[
                {
                  front: {
                    title: "Context-Aware AI",
                    icon: "1",
                    description: "Our AI understands relationships between concepts, not just keywords"
                  },
                  back: {
                    title: "Smart Understanding",
                    content: "Unlike traditional flashcard tools, our AI analyzes the context and relationships between concepts, creating more meaningful and connected learning experiences."
                  }
                },
                {
                  front: {
                    title: "Multi-Modal Learning",
                    icon: "2", 
                    description: "Text, voice, images - learn the way that works best for you"
                  },
                  back: {
                    title: "Multiple Input Methods",
                    content: "Upload documents, record voice notes, or type directly. Our platform adapts to your preferred learning style and converts everything into effective flashcards."
                  }
                },
                {
                  front: {
                    title: "Adaptive Intelligence",
                    icon: "3",
                    description: "The more you study, the smarter your learning path becomes"
                  },
                  back: {
                    title: "Personalized Learning",
                    content: "Our system learns from your study patterns, adjusting difficulty and timing to optimize retention using proven spaced repetition techniques."
                  }
                },
                {
                  front: {
                    title: "Seamless Integration",
                    icon: "4",
                    description: "Works with your existing study materials and learning workflow"
                  },
                  back: {
                    title: "Workflow Friendly",
                    content: "Import from PDFs, PowerPoints, or existing notes. Export to various formats. Integrates with your current study tools and habits."
                  }
                }
              ].map((card, index) => (
                <div 
                  key={index}
                  className="relative h-64 cursor-pointer perspective-1000"
                  onClick={() => handleCardFlip(index)}
                >
                  <div className={`relative w-full h-full transition-transform duration-500 transform-style-preserve-3d ${
                    flippedCards.includes(index) ? 'rotate-y-180' : ''
                  }`}>
                    {/* Front of card */}
                    <div className="absolute inset-0 w-full h-full backface-hidden bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow">
                      <div className="text-center h-full flex flex-col justify-center">
                        <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                          <span className="text-white font-bold text-sm">{card.front.icon}</span>
                        </div>
                        <h4 className="font-semibold mb-3 text-lg">{card.front.title}</h4>
                        <p className="text-sm text-muted-foreground">{card.front.description}</p>
                        <div className="mt-4 text-xs text-blue-600 font-medium">
                          Click to learn more →
                        </div>
                      </div>
                    </div>
                    
                    {/* Back of card */}
                    <div className="absolute inset-0 w-full h-full backface-hidden bg-gradient-to-br from-blue-600 to-purple-600 rounded-2xl p-6 shadow-lg rotate-y-180">
                      <div className="text-center h-full flex flex-col justify-center text-white">
                        <h4 className="font-semibold mb-3 text-lg">{card.back.title}</h4>
                        <p className="text-sm opacity-90 leading-relaxed">{card.back.content}</p>
                        <div className="mt-4 text-xs opacity-75 font-medium">
                          Click to flip back
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Loved by learners worldwide</h2>
            <p className="text-xl text-muted-foreground">Join thousands of students, professionals, and educators who have transformed their learning with Cardify AI</p>
          </div>

          <div className="max-w-7xl mx-auto relative overflow-hidden">
            <div className="relative h-80 overflow-visible">
              {testimonials.map((testimonial, index) => {
                const position = (index - currentTestimonial + testimonials.length) % testimonials.length;
                let transform = '';
                let scale = '';
                let opacity = '';
                let zIndex = '';
                
                if (position === 0) {
                  // Center card
                  transform = 'translateX(0%) scale(1)';
                  opacity = 'opacity-100';
                  zIndex = 'z-20';
                } else if (position === 1) {
                  // Right card
                  transform = 'translateX(20%) scale(0.85)';
                  opacity = 'opacity-30';
                  zIndex = 'z-10';
                } else if (position === testimonials.length - 1) {
                  // Left card
                  transform = 'translateX(-20%) scale(0.85)';
                  opacity = 'opacity-30';
                  zIndex = 'z-10';
                } else {
                  // Hidden cards
                  transform = 'translateX(80%) scale(0.8)';
                  opacity = 'opacity-0';
                  zIndex = 'z-0';
                }
                
                return (
                  <div 
                    key={index} 
                    className={`absolute top-1/2 left-1/2 w-full max-w-3xl transition-all duration-500 ${zIndex}`}
                    style={{ 
                      transform: `translateX(-50%) translateY(-50%) ${transform}`,
                      transformOrigin: 'center'
                    }}
                  >
                    <div 
                      key={`card-${currentTestimonial}-${index}`}
                      className={`bg-white rounded-2xl p-8 transition-all duration-500 ${opacity} ${position === 0 ? 'cursor-pointer hover:shadow-lg' : 'cursor-default'}`} 
                      style={{ 
                        boxShadow: position === 0 
                          ? '0 15px 35px -10px rgba(0, 0, 0, 0.15), 0 8px 15px -5px rgba(0, 0, 0, 0.1), 0 -2px 10px -2px rgba(0, 0, 0, 0.05)' 
                          : '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                        height: '280px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        background: 'white',
                        position: 'relative'
                      }}
                      onMouseEnter={() => {
                        if (position === 0) {
                          setIsHovering(true);
                          pausedTimeRef.current = Date.now();
                        }
                      }}
                      onMouseLeave={() => {
                        if (position === 0) {
                          setIsHovering(false);
                          totalPausedTimeRef.current += Date.now() - pausedTimeRef.current;
                        }
                      }}
                      onClick={() => {
                        if (position === 0) {
                          // Show full testimonial in a modal or expand
                          alert(`Full testimonial from ${testimonial.name}:\n\n"${testimonial.content}"`);
                        }
                      }}>
                      <div className="h-24 mb-4 overflow-hidden">
                        <p className="text-lg text-gray-700 italic leading-relaxed line-clamp-3">
                          "{testimonial.content}"
                        </p>
                      </div>
                      {testimonial.content.length > 120 && (
                        <div className="mb-4">
                          <button 
                            className={`text-sm font-medium transition-colors ${
                              position === 0 
                                ? 'text-blue-600 hover:text-blue-800 cursor-pointer' 
                                : 'text-gray-400 cursor-default'
                            }`}
                            onClick={() => {
                              if (position === 0) {
                                alert(`Full testimonial from ${testimonial.name}:\n\n"${testimonial.content}"`);
                              }
                            }}
                          >
                            Read full review →
                          </button>
                        </div>
                      )}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-lg">
                            {testimonial.name?.charAt(0) || 'U'}
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">{testimonial.name}</p>
                            <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          {[...Array(testimonial.rating || 5)].map((_, i) => (
                            <Star key={i} className="h-4 w-4 text-yellow-400 fill-current" />
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            
            {/* Progress bar */}
            <div className="w-full max-w-md mx-auto mb-4">
              <div className="carousel-progress">
                <div 
                  key={`progress-${currentTestimonial}`}
                  className="carousel-progress-bar"
                  style={{ width: `${progressWidth}%` }}
                ></div>
              </div>
            </div>
            
            {/* Pagination dots with navigation buttons */}
            <div className="flex items-center justify-center mt-2 gap-4">
              <button
                onClick={() => handleTestimonialClick(currentTestimonial === 0 ? testimonials.length - 1 : currentTestimonial - 1)}
                className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-md hover:shadow-lg"
              >
                <ChevronLeft className="h-4 w-4 text-white" />
              </button>
              
              <div className="flex space-x-2">
                {testimonials.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => handleTestimonialClick(index)}
                    className={`w-3 h-3 rounded-full transition-all duration-300 ${
                      index === currentTestimonial ? "bg-gradient-to-r from-blue-600 to-purple-600 shadow-md" : "bg-gray-300 hover:bg-gray-400"
                    }`}
                  />
                ))}
              </div>
              
              <button
                onClick={() => handleTestimonialClick(currentTestimonial === testimonials.length - 1 ? 0 : currentTestimonial + 1)}
                className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center hover:from-blue-700 hover:to-purple-700 transition-all duration-300 shadow-md hover:shadow-lg"
              >
                <ChevronRight className="h-4 w-4 text-white" />
              </button>
            </div>

          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mt-20">
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-600 mb-2">50,000+</div>
              <div className="text-muted-foreground">Active learners</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-purple-600 mb-2">2M+</div>
              <div className="text-muted-foreground">Flashcards created</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-green-600 mb-2">95%</div>
              <div className="text-muted-foreground">Retention improvement</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-yellow-600 mb-2">4.9★</div>
              <div className="text-muted-foreground">User rating</div>
            </div>
          </div>
        </div>
      </div>

      {/* Final CTA Section with Footer */}
      <div className="min-h-screen bg-gradient-to-br from-blue-600 to-purple-600 flex flex-col">
        <div className="flex-1 flex items-center">
          <div className="container mx-auto px-4 py-20 text-center">
          <h2 className="text-5xl font-bold text-white mb-6">
            Ready to transform your learning?
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-3xl mx-auto">
            Join thousands of learners who have already discovered the power of AI-driven personalized education
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/sign-up">
              <Button size="lg" className="bg-white text-purple-600 hover:bg-gray-50 border-0 text-lg px-8 py-4 transition-all duration-300">
                Start learning for free
              </Button>
            </Link>
            <Link href="/generate">
              <Button size="lg" className="bg-white/20 backdrop-blur-sm text-white hover:bg-white/30 border-0 text-lg px-8 py-4 transition-all duration-300">
                Try demo
              </Button>
            </Link>
          </div>
          
          <p className="text-blue-100 mt-8">
            No credit card required • 14-day free trial • Cancel anytime
          </p>
          </div>
        </div>
        
        {/* Footer with European links */}
        <div className="container mx-auto px-4 pb-8">
          <div className="border-t border-blue-400/30 pt-4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8 text-sm max-w-4xl mx-auto text-center">
            <div>
              <h4 className="font-semibold text-white mb-4">Legal</h4>
              <div className="space-y-2 text-blue-100">
                <Link href="/terms" className="block hover:text-white transition-colors">Terms of Service</Link>
                <Link href="/privacy" className="block hover:text-white transition-colors">Privacy Policy</Link>
                <Link href="/cookies" className="block hover:text-white transition-colors">Cookie Policy</Link>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Support</h4>
              <div className="space-y-2 text-blue-100">
                <Link href="/help" className="block hover:text-white transition-colors">Help Center</Link>
                <Link href="/contact" className="block hover:text-white transition-colors">Contact Us</Link>
                <Link href="/status" className="block hover:text-white transition-colors">Service Status</Link>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Company</h4>
              <div className="space-y-2 text-blue-100">
                <Link href="/about" className="block hover:text-white transition-colors">About Us</Link>
                <Link href="/careers" className="block hover:text-white transition-colors">Careers</Link>
                <Link href="/press" className="block hover:text-white transition-colors">Press</Link>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Compliance</h4>
              <div className="space-y-2 text-blue-100">
                <Link href="/gdpr" className="block hover:text-white transition-colors">GDPR</Link>
                <Link href="/accessibility" className="block hover:text-white transition-colors">Accessibility</Link>
                <Link href="/security" className="block hover:text-white transition-colors">Security</Link>
              </div>
            </div>
          </div>
          <div className="mt-8 text-center text-blue-100 text-xs max-w-4xl mx-auto">
            <p>&copy; 2024 Cardify AI. All rights reserved. Made with ❤️ in Europe.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
