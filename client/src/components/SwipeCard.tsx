import { useState, useRef, useEffect } from "react";
import { motion, useMotionValue, useTransform, PanInfo } from "framer-motion";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Check, X } from "lucide-react";

interface SwipeCardProps {
  studentName: string;
  studentPhoto?: string;
  onSwipe: (direction: 'left' | 'right') => void;
  index: number;
}

export default function SwipeCard({ studentName, studentPhoto, onSwipe, index }: SwipeCardProps) {
  const [exitX, setExitX] = useState(0);
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-25, 25]);
  const opacity = useTransform(x, [-200, -100, 0, 100, 200], [0, 1, 1, 1, 0]);
  
  const cardRef = useRef<HTMLDivElement>(null);

  const dragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 100) {
      setExitX(info.offset.x > 0 ? 200 : -200);
      onSwipe(info.offset.x > 0 ? 'right' : 'left');
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const dragDistance = useTransform(x, [-200, 0, 200], [0, 0, 0]);
  const [showIndicator, setShowIndicator] = useState<'present' | 'absent' | null>(null);

  useEffect(() => {
    const unsubscribe = x.onChange((latest) => {
      if (latest > 50) {
        setShowIndicator('present');
      } else if (latest < -50) {
        setShowIndicator('absent');
      } else {
        setShowIndicator(null);
      }
    });
    return unsubscribe;
  }, [x]);

  return (
    <motion.div
      ref={cardRef}
      style={{
        x,
        rotate,
        opacity,
        cursor: 'grab',
        position: 'absolute',
        width: '100%',
        maxWidth: '400px',
      }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={dragEnd}
      initial={{ scale: 0.95, y: index * 4 }}
      animate={
        exitX !== 0
          ? { x: exitX, opacity: 0, transition: { duration: 0.3 } }
          : { scale: 1, y: 0, transition: { duration: 0.3 } }
      }
      whileTap={{ cursor: 'grabbing' }}
      className="touch-none"
      data-testid={`card-student-${index}`}
    >
      <div
        className="bg-card rounded-2xl shadow-2xl overflow-hidden aspect-[3/4] relative"
        style={{
          boxShadow: showIndicator === 'present' 
            ? '0 20px 50px -12px hsl(var(--swipe-present-shadow))'
            : showIndicator === 'absent'
            ? '0 20px 50px -12px hsl(var(--swipe-absent-shadow))'
            : undefined
        }}
      >
        <div className="absolute inset-0 flex items-center justify-center bg-muted">
          <Avatar className="w-48 h-48">
            <AvatarImage src={studentPhoto} alt={studentName} />
            <AvatarFallback className="text-4xl">{getInitials(studentName)}</AvatarFallback>
          </Avatar>
        </div>
        
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
        
        <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
          <h3 className="text-2xl font-semibold" data-testid={`text-student-name-${index}`}>{studentName}</h3>
        </div>

        {showIndicator === 'present' && (
          <div className="absolute top-8 right-8 w-24 h-24 rounded-full bg-[hsl(var(--swipe-present))] flex items-center justify-center rotate-12 opacity-90">
            <Check className="w-14 h-14 text-white stroke-[3]" />
          </div>
        )}

        {showIndicator === 'absent' && (
          <div className="absolute top-8 left-8 w-24 h-24 rounded-full bg-[hsl(var(--swipe-absent))] flex items-center justify-center -rotate-12 opacity-90">
            <X className="w-14 h-14 text-white stroke-[3]" />
          </div>
        )}
      </div>
    </motion.div>
  );
}
