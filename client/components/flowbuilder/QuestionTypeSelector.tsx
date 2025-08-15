import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface QuestionTypeSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectType: (type: 'question' | 'buttons' | 'list') => void;
}

const QuestionTypeSelector: React.FC<QuestionTypeSelectorProps> = ({
  isOpen,
  onClose,
  onSelectType,
}) => {
  const QuestionIcon = () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 2C17.5 2 22 6.5 22 12s-4.5 10-10 10S2 17.5 2 12 6.5 2 12 2m0 18c4.4 0 8-3.6 8-8s-3.6-8-8-8-8 3.6-8 8 3.6 8 8 8m-1-12v6h2v-6h-2m0 8v2h2v-2h-2z"/>
    </svg>
  );

  const ButtonsIcon = () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
      <circle cx="12" cy="12" r="8" strokeWidth="2" stroke="currentColor" fill="none"/>
      <circle cx="12" cy="12" r="3" fill="currentColor"/>
    </svg>
  );

  const ListIcon = () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
      <path d="M3 5h18v2H3V5m0 6h18v2H3v-2m0 6h18v2H3v-2z"/>
    </svg>
  );

  const questionTypes = [
    {
      type: 'question' as const,
      title: 'Question',
      subtitle: 'Ask anything to the user',
      icon: QuestionIcon,
      gradient: 'from-orange-400 to-orange-500',
    },
    {
      type: 'buttons' as const,
      title: 'Buttons',
      subtitle: 'Choices based on buttons (Maximum of 3 choices)',
      icon: ButtonsIcon,
      gradient: 'from-orange-400 to-orange-500',
    },
    {
      type: 'list' as const,
      title: 'List',
      subtitle: 'Choices based on buttons (Maximum of 10 choices)',
      icon: ListIcon,
      gradient: 'from-orange-400 to-orange-500',
    },
  ];

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 z-40"
          onClick={onClose}
        />
      )}

      {/* Slide-out Panel */}
      <div className={`fixed top-0 left-0 h-full w-80 bg-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        {/* Header */}
        <div className="flex items-center gap-3 p-4 border-b bg-gray-50">
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <h2 className="text-lg font-semibold text-gray-900">Ask a question</h2>
        </div>

        {/* Content */}
        <div className="p-4 space-y-3">
          {questionTypes.map((questionType) => {
            const Icon = questionType.icon;
            return (
              <div
                key={questionType.type}
                onClick={() => {
                  onSelectType(questionType.type);
                  onClose();
                }}
                className="group relative overflow-hidden rounded-xl cursor-pointer hover:scale-[1.02] transition-all duration-200"
              >
                <div className={`bg-gradient-to-r ${questionType.gradient} p-4 text-white shadow-lg hover:shadow-xl transition-shadow`}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-base mb-1">{questionType.title}</h3>
                      <p className="text-sm opacity-90 leading-relaxed">{questionType.subtitle}</p>
                    </div>
                    <div className="ml-3 bg-white/20 rounded-full p-2 backdrop-blur-sm">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};

export default QuestionTypeSelector;
