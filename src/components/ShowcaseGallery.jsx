import React from 'react';
import { ArrowLeft, Trophy, Lock, GraduationCap, Star, ExternalLink } from 'lucide-react';

export default function ShowcaseGallery({ navigateTo, teams, submissions, competitionStage }) {
  const rankedSubmissions = [...submissions]
    .filter(s => s.score !== null && s.status === 'Reviewed')
    .sort((a, b) => Number(b.score) - Number(a.score));

  return (
    <div className="min-h-screen bg-[#FEF9F0] p-4 md:p-12 overflow-x-hidden">
      <header className="max-w-6xl mx-auto mb-8 md:mb-12 pt-4 md:pt-0">
        <button onClick={() => navigateTo('landing')} className="flex items-center text-[#133C55] hover:underline font-bold mb-8">
          <ArrowLeft size={16} className="mr-2" /> <span className="hidden md:inline">Back to Home</span>
        </button>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-gray-300 pb-8">
          <div>
            <h1 className="text-3xl md:text-5xl font-black text-[#133C55] mb-3 md:mb-4 flex items-center gap-3 md:gap-4">
              <Trophy className="text-[#F9A826]" size={40} /> <span className="leading-tight">Innovation Showcase</span>
            </h1>
            <p className="text-base md:text-xl text-gray-600">The top solutions from the Coderina University Challenge.</p>
          </div>
          {competitionStage !== 6 && (
            <div className="px-4 py-3 bg-yellow-100 text-yellow-800 rounded-xl font-bold flex items-center gap-2 w-full md:w-auto justify-center text-sm md:text-base">
              <Lock size={18} /> Showcase Locked (Awaiting Finals)
            </div>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto">
        {competitionStage !== 6 ? (
          <div className="text-center py-16 md:py-20 bg-white rounded-3xl shadow-sm border border-gray-200 mx-2 md:mx-0">
            <Trophy size={64} className="mx-auto text-gray-300 mb-6" />
            <h2 className="text-2xl md:text-3xl font-bold text-gray-400 mb-4">The Finals Haven't Started Yet</h2>
            <p className="text-sm md:text-base text-gray-500 px-4">Check back later when the competition reaches Stage 6 to view the winning projects.</p>
          </div>
        ) : rankedSubmissions.length === 0 ? (
          <div className="text-center py-16 md:py-20 bg-white rounded-3xl shadow-sm border border-gray-200 mx-2 md:mx-0">
            <p className="text-gray-500 italic text-sm md:text-base">No scored projects available for the showcase yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 px-2 md:px-0">
            {rankedSubmissions.map((sub, index) => {
              const team = teams.find(t => t.id === sub.teamId);
              return (
                <div key={sub.id} className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden flex flex-col hover:shadow-xl transition-shadow relative">
                  <div className="absolute top-0 right-0 bg-[#F9A826] text-[#133C55] w-14 h-14 md:w-16 md:h-16 rounded-bl-full flex justify-end items-start p-3 md:p-3 shadow-sm z-10">
                    <span className="font-black text-lg md:text-xl leading-none">#{index + 1}</span>
                  </div>
                  <div className="p-6 md:p-8 flex-1">
                    <div className="mb-6 pr-10 md:pr-12">
                      <h3 className="text-2xl md:text-3xl font-bold text-[#133C55] mb-2 leading-tight">{sub.teamName}</h3>
                      <p className="text-sm md:text-base text-gray-500 font-medium flex items-start md:items-center gap-2">
                        <GraduationCap size={18} className="mt-0.5 md:mt-0 flex-shrink-0" /> {team ? team.institution : 'Unknown Institution'}
                      </p>
                    </div>
                    <div className="bg-blue-50 p-5 md:p-6 rounded-2xl border border-blue-100 mb-6 md:mb-8">
                      <h4 className="text-xs md:text-sm font-bold text-blue-800 uppercase tracking-wider mb-3">Project Abstract</h4>
                      <p className="text-gray-700 leading-relaxed text-sm">{sub.abstract}</p>
                    </div>
                  </div>
                  <div className="bg-gray-50 p-5 md:p-6 border-t border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-1 text-[#F9A826] self-start sm:self-center">
                      <Star size={20} fill="#F9A826" />
                      <span className="font-bold text-[#133C55] text-sm md:text-base">Score: {sub.score}</span>
                    </div>
                    {sub.pitchDeckUrl ? (
                      <a href={sub.pitchDeckUrl} target="_blank" rel="noreferrer" className="w-full sm:w-auto flex justify-center items-center gap-2 px-5 py-3 md:py-2.5 bg-[#133C55] text-white font-bold rounded-xl hover:bg-blue-900 transition-colors text-sm">
                        View Pitch Deck <ExternalLink size={16} />
                      </a>
                    ) : (
                      <span className="text-xs md:text-sm text-gray-400 italic self-start sm:self-center">No Deck Available</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
