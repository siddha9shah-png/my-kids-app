
import React from 'react';
import { Subject } from '../types';

interface SubjectCardProps {
  subject: Subject;
  icon: string;
  color: string;
  onClick: () => void;
}

const SubjectCard: React.FC<SubjectCardProps> = ({ subject, icon, color, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`${color} p-8 rounded-3xl shadow-xl hover:scale-105 transition-transform duration-300 flex flex-col items-center justify-center gap-4 text-white border-b-8 border-black/10`}
    >
      <span className="text-6xl">{icon}</span>
      <h3 className="text-2xl font-bold">{subject}</h3>
      <p className="text-sm opacity-90">Start the Adventure!</p>
    </button>
  );
};

export default SubjectCard;
