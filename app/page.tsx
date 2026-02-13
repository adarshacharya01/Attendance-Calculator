'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle, TrendingDown, TrendingUp } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function AttendanceCalculator() {
  const [totalClasses, setTotalClasses] = useState(30);
  const [classesAttended, setClassesAttended] = useState(25);
  const [minRequired, setMinRequired] = useState(75);
  const [futureBunks, setFutureBunks] = useState(0);

  const [currentAttendance, setCurrentAttendance] = useState(0);
  const [futureAttendance, setFutureAttendance] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('attendanceData');
    if (saved) {
      const data = JSON.parse(saved);
      setTotalClasses(data.totalClasses);
      setClassesAttended(data.classesAttended);
      setMinRequired(data.minRequired);
      setFutureBunks(data.futureBunks);
    }
  }, []);

  // Calculate and validate
  useEffect(() => {
    const newErrors: string[] = [];

    // Validation
    if (totalClasses <= 0) {
      newErrors.push('Total classes must be greater than 0');
    }
    if (classesAttended < 0) {
      newErrors.push('Classes attended cannot be negative');
    }
    if (classesAttended > totalClasses) {
      newErrors.push('Classes attended cannot exceed total classes');
    }
    if (minRequired < 0 || minRequired > 100) {
      newErrors.push('Minimum required must be between 0 and 100');
    }
    if (futureBunks < 0) {
      newErrors.push('Future bunks cannot be negative');
    }

    setErrors(newErrors);

    // Calculations
    if (totalClasses > 0) {
      const current = (classesAttended / totalClasses) * 100;
      setCurrentAttendance(current);

      const newTotal = totalClasses + futureBunks;
      const future = (classesAttended / newTotal) * 100;
      setFutureAttendance(future);
    }

    // Save to localStorage
    localStorage.setItem(
      'attendanceData',
      JSON.stringify({
        totalClasses,
        classesAttended,
        minRequired,
        futureBunks,
      })
    );
  }, [totalClasses, classesAttended, minRequired, futureBunks]);

  const getStatusColor = (attendance: number): string => {
    if (attendance >= minRequired) return 'success';
    if (attendance >= minRequired - 2) return 'warning';
    return 'destructive';
  };

  const getStatusLabel = (attendance: number): string => {
    if (attendance >= minRequired) return 'On Track';
    if (attendance >= minRequired - 2) return 'Critical';
    return 'Below Requirement';
  };

  const isValidInput = errors.length === 0;

  return (
    <div className='min-h-screen bg-background flex items-center justify-center p-4'>
      <Card className='w-full max-w-md shadow-lg border-2'>
        <CardHeader className='space-y-2'>
          <CardTitle className='text-3xl font-bold text-center'>Attendance Calculator</CardTitle>
          <CardDescription className='text-center'>
            Understand your attendance impact
          </CardDescription>
        </CardHeader>

        <CardContent className='space-y-6'>
          {/* Error Messages */}
          {errors.length > 0 && (
            <Alert variant='destructive'>
              <AlertCircle className='h-4 w-4' />
              <AlertDescription>
                <ul className='list-disc list-inside space-y-1'>
                  {errors.map((error, idx) => (
                    <li key={idx} className='text-sm'>
                      {error}
                    </li>
                  ))}
                </ul>
              </AlertDescription>
            </Alert>
          )}

          {/* Input Section */}
          <div className='space-y-4 bg-secondary/30 p-4 rounded-lg border'>
            <div className='space-y-2'>
              <Label htmlFor='total-classes' className='font-semibold'>
                Total Classes Conducted
              </Label>
              <Input
                id='total-classes'
                type='number'
                min='1'
                value={totalClasses}
                onChange={(e) => setTotalClasses(Math.max(1, parseInt(e.target.value) || 0))}
                className='border-2'
              />
            </div>

            <div className='space-y-2'>
              <Label htmlFor='classes-attended' className='font-semibold'>
                Classes Attended
              </Label>
              <Input
                id='classes-attended'
                type='number'
                min='0'
                value={classesAttended}
                onChange={(e) => setClassesAttended(Math.max(0, parseInt(e.target.value) || 0))}
                className='border-2'
              />
            </div>

            <div className='space-y-2'>
              <Label htmlFor='min-required' className='font-semibold'>
                Minimum Required Attendance (%)
              </Label>
              <Input
                id='min-required'
                type='number'
                min='0'
                max='100'
                value={minRequired}
                onChange={(e) => setMinRequired(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))}
                className='border-2'
              />
            </div>

            <div className='space-y-2'>
              <Label htmlFor='future-bunks' className='font-semibold'>
                Classes You Plan to Skip
              </Label>
              <Input
                id='future-bunks'
                type='number'
                min='0'
                value={futureBunks}
                onChange={(e) => setFutureBunks(Math.max(0, parseInt(e.target.value) || 0))}
                className='border-2'
              />
            </div>
          </div>

          {/* Results Section */}
          {isValidInput && (
            <div className='space-y-4'>
              {/* Current Attendance */}
              <div className={`p-4 rounded-lg border-2 ${
                getStatusColor(currentAttendance) === 'success'
                  ? 'bg-green-50 border-green-300'
                  : getStatusColor(currentAttendance) === 'warning'
                    ? 'bg-yellow-50 border-yellow-300'
                    : 'bg-red-50 border-red-300'
              }`}>
                <div className='flex items-center justify-between mb-2'>
                  <p className='text-sm font-semibold text-gray-700'>Current Attendance</p>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      getStatusColor(currentAttendance) === 'success'
                        ? 'bg-green-200 text-green-800'
                        : getStatusColor(currentAttendance) === 'warning'
                          ? 'bg-yellow-200 text-yellow-800'
                          : 'bg-red-200 text-red-800'
                    }`}
                  >
                    {getStatusLabel(currentAttendance)}
                  </span>
                </div>
                <p className='text-3xl font-bold text-gray-900'>{currentAttendance.toFixed(1)}%</p>
              </div>

              {/* Attendance After Bunking */}
              <div className={`p-4 rounded-lg border-2 ${
                getStatusColor(futureAttendance) === 'success'
                  ? 'bg-green-50 border-green-300'
                  : getStatusColor(futureAttendance) === 'warning'
                    ? 'bg-yellow-50 border-yellow-300'
                    : 'bg-red-50 border-red-300'
              }`}>
                <div className='flex items-center justify-between mb-2'>
                  <p className='text-sm font-semibold text-gray-700'>After Skipping {futureBunks} Classes</p>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      getStatusColor(futureAttendance) === 'success'
                        ? 'bg-green-200 text-green-800'
                        : getStatusColor(futureAttendance) === 'warning'
                          ? 'bg-yellow-200 text-yellow-800'
                          : 'bg-red-200 text-red-800'
                    }`}
                  >
                    {getStatusLabel(futureAttendance)}
                  </span>
                </div>
                <div className='flex items-baseline gap-2'>
                  <p className='text-3xl font-bold text-gray-900'>{futureAttendance.toFixed(1)}%</p>
                  <span
                    className={`flex items-center gap-1 text-sm font-semibold ${
                      futureAttendance < currentAttendance ? 'text-red-600' : 'text-green-600'
                    }`}
                  >
                    {futureAttendance < currentAttendance ? (
                      <>
                        <TrendingDown className='h-4 w-4' />
                        {(currentAttendance - futureAttendance).toFixed(1)}%
                      </>
                    ) : (
                      <>
                        <TrendingUp className='h-4 w-4' />
                        +{(futureAttendance - currentAttendance).toFixed(1)}%
                      </>
                    )}
                  </span>
                </div>
              </div>

              {/* Requirement Line */}
              <div className='p-3 bg-blue-50 border-2 border-blue-300 rounded-lg text-center'>
                <p className='text-sm text-gray-600'>
                  Minimum Required: <span className='font-bold text-gray-900'>{minRequired}%</span>
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
