import AttendanceSummary from '../AttendanceSummary';

export default function AttendanceSummaryExample() {
  return (
    <AttendanceSummary
      totalStudents={25}
      present={22}
      absent={3}
      onContinue={() => console.log('Continue clicked')}
    />
  );
}
