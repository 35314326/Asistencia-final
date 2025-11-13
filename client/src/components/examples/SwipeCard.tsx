import SwipeCard from '../SwipeCard';
import studentPhoto1 from '@assets/generated_images/Male_student_portrait_1_3fc862ec.png';

export default function SwipeCardExample() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="relative w-full max-w-md h-[600px] flex items-center justify-center">
        <SwipeCard
          studentName="Juan Pérez"
          studentPhoto={studentPhoto1}
          onSwipe={(direction) => console.log(`Swiped ${direction}`)}
          index={0}
        />
      </div>
    </div>
  );
}
