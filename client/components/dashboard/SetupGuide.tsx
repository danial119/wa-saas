import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  CheckCircle,
  Circle,
  Bot,
  MessageSquare,
  Users,
  Settings,
  Zap,
  ArrowRight,
  PlayCircle,
} from "lucide-react";

export default function SetupGuide() {
  const [completedSteps, setCompletedSteps] = useState([1, 2]); // Demo: first 2 steps completed

  const setupSteps = [
    {
      id: 1,
      title: "Connect WhatsApp",
      description: "Link your WhatsApp account",
      href: "/dashboard/bot-status",
      icon: MessageSquare,
      estimated: "2 min",
    },
    {
      id: 2,
      title: "Configure AI Chatbot",
      description: "Set up automated responses",
      href: "/dashboard/bot-status",
      icon: Bot,
      estimated: "5 min",
    },
    {
      id: 3,
      title: "Import Contacts",
      description: "Add your customer list",
      href: "/dashboard/users",
      icon: Users,
      estimated: "3 min",
    },
    {
      id: 4,
      title: "Create First Blast",
      description: "Send your first campaign",
      href: "/dashboard/blast",
      icon: Zap,
      estimated: "4 min",
    },
    {
      id: 5,
      title: "Setup Analytics",
      description: "Configure reporting preferences",
      href: "/dashboard/analytics",
      icon: Settings,
      estimated: "2 min",
    },
  ];

  const completionPercentage = Math.round(
    (completedSteps.length / setupSteps.length) * 100,
  );

  const nextStep = setupSteps.find((step) => !completedSteps.includes(step.id));

  return (
    <Card className="border-l-4 border-l-blue-500">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <PlayCircle className="h-5 w-5 text-blue-500" />
              Setup Guide
            </CardTitle>
            <CardDescription>
              Complete these steps to get the most out of MYBott
            </CardDescription>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-blue-600">
              {completionPercentage}%
            </div>
            <div className="text-xs text-gray-500">Complete</div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">
              {completedSteps.length} of {setupSteps.length} steps completed
            </span>
            <span className="text-blue-600 font-medium">
              {completionPercentage}%
            </span>
          </div>
          <Progress value={completionPercentage} className="h-2" />
        </div>

        {/* Next Step Highlight */}
        {nextStep && (
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
                    <nextStep.icon className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h4 className="font-medium text-blue-900">
                      Next: {nextStep.title}
                    </h4>
                    <p className="text-sm text-blue-700">
                      {nextStep.description} • {nextStep.estimated}
                    </p>
                  </div>
                </div>
                <Button size="sm" asChild>
                  <Link to={nextStep.href}>
                    Continue <ArrowRight className="w-4 h-4 ml-1" />
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* All Steps List */}
        <div className="space-y-2">
          <h4 className="font-medium text-gray-900 text-sm">All Steps</h4>
          <div className="space-y-2">
            {setupSteps.map((step) => {
              const isCompleted = completedSteps.includes(step.id);
              const isNext = nextStep?.id === step.id;

              return (
                <Link
                  key={step.id}
                  to={step.href}
                  className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                    isNext
                      ? "border-blue-200 bg-blue-50 hover:bg-blue-100"
                      : isCompleted
                        ? "border-green-200 bg-green-50"
                        : "border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center ${
                      isCompleted
                        ? "bg-green-500 text-white"
                        : isNext
                          ? "bg-blue-500 text-white"
                          : "border-2 border-gray-300"
                    }`}
                  >
                    {isCompleted ? (
                      <CheckCircle className="w-4 h-4" />
                    ) : (
                      <span className="text-xs font-medium">{step.id}</span>
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-medium ${
                          isCompleted
                            ? "text-green-900"
                            : isNext
                              ? "text-blue-900"
                              : "text-gray-900"
                        }`}
                      >
                        {step.title}
                      </span>
                      {isCompleted && (
                        <Badge
                          variant="default"
                          className="bg-green-500 text-xs"
                        >
                          Done
                        </Badge>
                      )}
                      {isNext && (
                        <Badge
                          variant="default"
                          className="bg-blue-500 text-xs"
                        >
                          Next
                        </Badge>
                      )}
                    </div>
                    <p
                      className={`text-sm ${
                        isCompleted
                          ? "text-green-700"
                          : isNext
                            ? "text-blue-700"
                            : "text-gray-500"
                      }`}
                    >
                      {step.description}
                    </p>
                  </div>
                  <div className="text-xs text-gray-500">{step.estimated}</div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Completion Celebration */}
        {completionPercentage === 100 && (
          <Card className="bg-green-50 border-green-200">
            <CardContent className="p-4 text-center">
              <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
              <h4 className="font-medium text-green-900 mb-1">
                🎉 Setup Complete!
              </h4>
              <p className="text-sm text-green-700">
                Your MYBott is fully configured and ready to go!
              </p>
            </CardContent>
          </Card>
        )}
      </CardContent>
    </Card>
  );
}
