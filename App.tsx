import React, { useState } from 'react';
import type { LessonPlanData } from './types';
import { generateLessonPlan } from './services/geminiService';
import LessonPlanForm from './components/LessonPlanForm';
import LessonPlanDisplay from './components/LessonPlanDisplay';
import QuickGuide from './components/QuickGuide';
import DigitalCompetencies from './components/DigitalCompetencies';
import { SparklesIcon } from './components/icons/SparklesIcon';

// Helper to read file content as text
const readFileAsText = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsText(file);
    });
};

// Helper to read image file as base64
const readFileAsBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            const result = reader.result as string;
            // result is "data:image/jpeg;base64,...." -> strip the prefix
            resolve(result.split(',')[1]);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
};


const App: React.FC = () => {
  const [formData, setFormData] = useState<LessonPlanData>({
    bookSet: '',
    subject: '',
    grade: '',
    sgkFile: [],
    ycddFile: [],
    plan5512File: [],
  });

  const [generatedPlan, setGeneratedPlan] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.sgkFile.length === 0) {
        setError('Vui lòng tải lên ít nhất một file hoặc ảnh Sách giáo khoa.');
        return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedPlan('');
    setIsSubmitted(true);

    try {
      const sgkFilesPromises = formData.sgkFile.map(async (file) => {
        const mimeType = file.type;
        let content: string;
        if (mimeType.startsWith('image/')) {
          content = await readFileAsBase64(file);
        } else {
          content = await readFileAsText(file);
        }
        return { content, mimeType };
      });

      const ycddContentsPromises = formData.ycddFile.map(file => readFileAsText(file));
      const plan5512ContentsPromises = formData.plan5512File.map(file => readFileAsText(file));
      
      const [sgkFiles, ycddContents, plan5512Contents] = await Promise.all([
        Promise.all(sgkFilesPromises),
        Promise.all(ycddContentsPromises),
        Promise.all(plan5512ContentsPromises)
      ]);

      const plan = await generateLessonPlan({
        bookSet: formData.bookSet,
        subject: formData.subject,
        grade: formData.grade,
        sgkFiles,
        ycddContents,
        plan5512Contents
      });

      setGeneratedPlan(plan);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đã xảy ra lỗi không xác định. Vui lòng thử lại.');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleNewPlan = () => {
    setIsSubmitted(false);
    setGeneratedPlan('');
    setError(null);
    setFormData({
      bookSet: '',
      subject: '',
      grade: '',
      sgkFile: [],
      ycddFile: [],
      plan5512File: [],
    });
  }

  return (
    <div className="min-h-screen bg-brand-bg text-gray-200 flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-7xl">
        <header className="text-center mb-10">
            <div className="inline-flex items-center gap-3">
              <SparklesIcon className="w-8 h-8 text-brand-cyan" />
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                TÍCH HỢP NLS VÀO KHBD
              </h1>
            </div>
            <p className="mt-2 text-md text-slate-400">by cô Thùy kute</p>
          </header>
        <main className="w-full">
          {isSubmitted ? (
              <LessonPlanDisplay
                  generatedPlan={generatedPlan}
                  isLoading={isLoading}
                  error={error}
                  onNewPlan={handleNewPlan}
                  formData={{
                    topic: formData.sgkFile.map(f => f.name).join(', ') || 'Từ tài liệu đã tải lên',
                    bookSet: formData.bookSet,
                    subject: formData.subject,
                    grade: formData.grade
                  }}
              />
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                <div className="lg:col-span-2 space-y-8">
                    <LessonPlanForm
                    formData={formData}
                    setFormData={setFormData}
                    onSubmit={handleSubmit}
                    isLoading={isLoading}
                    />
                </div>
                <div className="space-y-8">
                    <QuickGuide />
                    <DigitalCompetencies />
                </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;