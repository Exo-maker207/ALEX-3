
import React from 'react';
import { BookOpenIcon, PencilIcon } from './icons';
import { LEVEL_GUIDES } from '../constants';

interface ChoiceViewProps {
    subject: string;
    level: string;
    onSelectQuiz: () => void;
    onBack: () => void;
}

const ChoiceView: React.FC<ChoiceViewProps> = ({ subject, level, onSelectQuiz, onBack }) => {
    const guidesForLevel = level ? LEVEL_GUIDES[level as keyof typeof LEVEL_GUIDES] : [];
    const guideForSubject = guidesForLevel?.find(g => g.subject === subject);

    return (
        <div className="text-center bg-slate-800/80 backdrop-blur-sm p-8 sm:p-10 rounded-xl shadow-2xl animate-fade-in border border-slate-700">
            <h2 className="text-3xl font-bold text-slate-100 mb-2">Ready to Go!</h2>
            <p className="text-slate-400 mb-8 max-w-md mx-auto">
                You've selected <span className="font-semibold text-blue-400">{subject}</span> for <span className="font-semibold text-blue-400">{level}</span>. What's next?
            </p>

            <div className="grid sm:grid-cols-2 gap-6 mb-8">
                {/* Quiz Card */}
                <div
                    onClick={onSelectQuiz}
                    className="group p-6 bg-slate-900 rounded-lg border border-slate-600 hover:bg-slate-700/50 hover:border-blue-500 transition-all duration-300 cursor-pointer text-left transform hover:-translate-y-1"
                >
                    <PencilIcon className="h-8 w-8 text-blue-500 mb-3 group-hover:text-blue-400 transition-colors" />
                    <h3 className="text-xl font-bold text-slate-100 mb-2">Create a Quiz</h3>
                    <p className="text-slate-400">Provide your lesson content to generate a custom multiple-choice quiz for your students.</p>
                </div>

                {/* Guide Card */}
                <a
                    href={guideForSubject?.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`group p-6 bg-slate-900 rounded-lg border border-slate-600 text-left transition-all duration-300 block ${guideForSubject ? 'hover:bg-slate-700/50 hover:border-blue-500 cursor-pointer transform hover:-translate-y-1' : 'opacity-50 cursor-not-allowed'}`}
                    onClick={(e) => !guideForSubject && e.preventDefault()}
                    aria-disabled={!guideForSubject}
                >
                    <BookOpenIcon className="h-8 w-8 text-blue-500 mb-3 group-hover:text-blue-400 transition-colors" />
                    <h3 className="text-xl font-bold text-slate-100 mb-2">Teacher's Guide</h3>
                    {guideForSubject ? (
                         <p className="text-slate-400">Access the curriculum guide for {subject} - {level}.</p>
                    ) : (
                         <p className="text-slate-400">The guide for this subject and level is not yet available.</p>
                    )}
                </a>
            </div>

            <button
                type="button"
                onClick={onBack}
                className="w-full sm:w-auto bg-slate-600 hover:bg-slate-700 text-white font-bold py-3 px-8 rounded-lg transition-all duration-300"
            >
                Back to Selection
            </button>
        </div>
    );
};

export default ChoiceView;
