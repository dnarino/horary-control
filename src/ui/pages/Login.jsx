import React, { useState, useMemo } from 'react';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { useAuth } from '../../core/hooks/useAuth.jsx';
import { cn } from '../../core/utils/cn';
import { CheckCircle2, Circle } from 'lucide-react';

const DEPARTMENTS = [
  "Engineering",
  "Human Resources",
  "Sales",
  "Marketing",
  "IT Support",
  "Finance",
  "Operations"
];

export function Login() {
  const { signIn, finalizeLogin, signUp, loading, error: authError } = useAuth();
  const [isSignUp, setIsSignUp] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  
  // Step 2 State
  const [needsGroupSelection, setNeedsGroupSelection] = useState(false);
  const [pendingUser, setPendingUser] = useState(null);
  const [availableGroups, setAvailableGroups] = useState([]);

  // Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [department, setDepartment] = useState('');
  const [employeeId, setEmployeeId] = useState('');

  // Real-time password validation logic
  const pwdReqs = useMemo(() => {
    return {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      symbol: /[\W_]/.test(password),
    };
  }, [password]);

  const isPasswordValid = Object.values(pwdReqs).every(Boolean);

  const isFormValid = useMemo(() => {
    if (isSignUp) {
      return email && firstName && lastName && department && employeeId && isPasswordValid;
    }
    return email && password.length > 0;
  }, [isSignUp, email, password, firstName, lastName, department, employeeId, isPasswordValid]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');

    if (isSignUp) {
      if (!isFormValid) return; // Protected by disabled button, but safe-guarding
      
      const metadata = {
        first_name: firstName,
        last_name: lastName,
        department,
        employee_id: employeeId
      };

      const res = await signUp(email, password, metadata);
      if (!res.success) {
        setValidationError(res.error);
      } else {
        setIsSignUp(false);
        setPassword('');
        setSuccessMessage('Account created successfully! Please sign in below.');
      }

    } else {
      const res = await signIn(email, password);
      if (res.requiresGroupSelection) {
        setPendingUser(res.user);
        setAvailableGroups(res.availableGroups);
        setNeedsGroupSelection(true);
        setValidationError('');
      } else if (!res.success) {
        setValidationError(res.error);
      }
    }
  };

  const handleGroupSelect = async (groupId) => {
    const res = await finalizeLogin(pendingUser, groupId);
    if (!res.success) setValidationError(res.error);
  };

  const toggleMode = () => {
    setIsSignUp(!isSignUp);
    setValidationError('');
    setSuccessMessage('');
    setPassword('');
  };

  const currentError = validationError || authError;

  return (
    <div className="min-h-screen bg-brand-light flex items-center justify-center p-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl overflow-hidden">
        <div className="bg-brand-primary p-8 text-center text-white">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center mx-auto mb-4 backdrop-blur-sm">
            <span className="text-white font-bold text-3xl">H</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight">
            {needsGroupSelection ? 'Select Workspace' : (isSignUp ? 'Create Account' : 'Welcome back')}
          </h2>
          <p className="text-brand-accent mt-2 opacity-90">
            {needsGroupSelection ? 'Choose a project to log your hours' : 'Horary Time Tracking'}
          </p>
        </div>

        <div className="p-8 pb-10">
          
          {needsGroupSelection ? (
            <div className="space-y-4">
              <p className="text-slate-600 text-sm text-center mb-6">You are assigned to multiple projects. Select one to proceed.</p>
              {availableGroups.map(group => (
                <button
                  key={group.id}
                  onClick={() => handleGroupSelect(group.id)}
                  className="w-full text-left p-4 rounded-xl border-2 border-slate-100 hover:border-brand-primary hover:bg-slate-50 transition-all group relative overflow-hidden"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-slate-900 group-hover:text-brand-primary transition-colors">{group.name}</h3>
                      <p className="text-xs text-slate-500 mt-1">ID: {group.id}</p>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center group-hover:bg-brand-primary/10 transition-colors">
                      <span className="text-slate-400 group-hover:text-brand-primary">→</span>
                    </div>
                  </div>
                </button>
              ))}
              <div className="mt-6 text-center">
                <button onClick={() => setNeedsGroupSelection(false)} className="text-sm text-slate-500 hover:text-brand-primary">
                  Cancel & Go Back
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 px-2">
              {successMessage && !isSignUp && (
                <div className="p-3 rounded-lg bg-lime-50 text-lime-700 text-sm border border-lime-200">
                  {successMessage}
                </div>
              )}

          {currentError && (
            <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm border border-red-100">
              {currentError}
            </div>
          )}
          
          {isSignUp && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">First Name</label>
                <input 
                  type="text" 
                  required={isSignUp}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/50 text-slate-900"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Last Name</label>
                <input 
                  type="text" 
                  required={isSignUp}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/50 text-slate-900"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Department</label>
                <select
                  required={isSignUp}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/50 text-slate-900 bg-white"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                >
                  <option value="" disabled>Select Department</option>
                  {DEPARTMENTS.map(dept => (
                    <option key={dept} value={dept}>{dept}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Employee ID</label>
                <input 
                  type="text" 
                  required={isSignUp}
                  className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/50 text-slate-900"
                  placeholder="e.g. EMP-1029"
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input 
              type="email" 
              required
              className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/50 text-slate-900"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
            <input 
              type="password" 
              required
              className="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-primary/50 text-slate-900"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {isSignUp && (
              <div className="mt-3 bg-slate-50 p-3 rounded-lg border border-slate-100">
                <p className="text-xs font-medium text-slate-700 mb-2">Password Requirements:</p>
                <ul className="space-y-1.5">
                  <li className={cn("flex items-center text-xs", pwdReqs.length ? "text-lime-700" : "text-slate-500")}>
                    {pwdReqs.length ? <CheckCircle2 className="w-3.5 h-3.5 mr-2" /> : <Circle className="w-3.5 h-3.5 mr-2" />}
                    At least 8 characters long
                  </li>
                  <li className={cn("flex items-center text-xs", pwdReqs.uppercase ? "text-lime-700" : "text-slate-500")}>
                    {pwdReqs.uppercase ? <CheckCircle2 className="w-3.5 h-3.5 mr-2" /> : <Circle className="w-3.5 h-3.5 mr-2" />}
                    Contains an uppercase letter
                  </li>
                  <li className={cn("flex items-center text-xs", pwdReqs.lowercase ? "text-lime-700" : "text-slate-500")}>
                    {pwdReqs.lowercase ? <CheckCircle2 className="w-3.5 h-3.5 mr-2" /> : <Circle className="w-3.5 h-3.5 mr-2" />}
                    Contains a lowercase letter
                  </li>
                  <li className={cn("flex items-center text-xs", pwdReqs.symbol ? "text-lime-700" : "text-slate-500")}>
                    {pwdReqs.symbol ? <CheckCircle2 className="w-3.5 h-3.5 mr-2" /> : <Circle className="w-3.5 h-3.5 mr-2" />}
                    Contains a special symbol (e.g. !@#$%)
                  </li>
                </ul>
              </div>
            )}
          </div>

          <Button 
            type="submit" 
            variant="primary" 
            className="w-full mt-6"
            disabled={loading || (isSignUp && !isPasswordValid)}
          >
            {loading ? 'Authenticating...' : (isSignUp ? 'Create Account' : 'Sign In')}
            </Button>
          </form>
          )}

          {!needsGroupSelection && (
            <p className="text-center mt-8 text-sm text-slate-600 font-medium">
              {isSignUp ? 'Already have an account?' : 'Need an account?'}
              <button 
                onClick={toggleMode}
                className="ml-2 text-brand-primary hover:text-brand-accent transition-colors font-bold"
              >
                {isSignUp ? 'Sign In' : 'Sign Up'}
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
