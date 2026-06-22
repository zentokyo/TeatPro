'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut, User as UserIcon, Plus, Info, Award, GraduationCap, Briefcase, Theater, Users, AlertCircle, CheckCircle } from 'lucide-react';
import { api } from '../../../lib/api';
import { Employee, VoiceType, Rank, EducationInstitution, Specialty, PerformanceRole, Performance } from '../../../lib/types';

export default function HRDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  
  // Data lists
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [actors, setActors] = useState<Employee[]>([]);
  const [performances, setPerformances] = useState<Performance[]>([]);
  const [roles, setRoles] = useState<PerformanceRole[]>([]);
  
  // Dictionaries
  const [voiceTypes, setVoiceTypes] = useState<VoiceType[]>([]);
  const [ranks, setRanks] = useState<Rank[]>([]);
  const [institutions, setInstitutions] = useState<EducationInstitution[]>([]);
  const [specialties, setSpecialties] = useState<Specialty[]>([]);

  // Selected entities
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [activeTab, setActiveTab] = useState<'actors' | 'directors' | 'lights' | 'others'>('actors');
  const [activeHRMode, setActiveHRMode] = useState<'database' | 'casting'>('database');
  const [actorAssignments, setActorAssignments] = useState<any[]>([]);
  const [productionGroupAssignments, setProductionGroupAssignments] = useState<any[]>([]);

  // Production Group Assignment Form State
  const [prodGroupEmployeeId, setProdGroupEmployeeId] = useState('');
  const [prodGroupSpecialtyId, setProdGroupSpecialtyId] = useState('');
  const [selectedCastingPerfId, setSelectedCastingPerfId] = useState('');
  
  // UI Forms State
  const [showAddEmpForm, setShowAddEmpForm] = useState(false);
  const [newEmp, setNewEmp] = useState({
    lastName: '',
    firstName: '',
    middleName: '',
    gender: 'М',
    birthDate: '',
    phone: '',
    hireDate: '',
    status: 'ACTIVE',
  });

  // Associations forms
  const [actorProfileForm, setActorProfileForm] = useState({ voiceTypeId: '', height: '', specialNotes: '' });
  const [directorProfileForm, setDirectorProfileForm] = useState({ directedPlaysCount: '', preferredStyle: '' });
  const [lightProfileForm, setLightProfileForm] = useState({ consoleType: '', experienceYears: '' });
  const [rankForm, setRankForm] = useState({ rankId: '', awardDate: '', certificateNumber: '' });
  const [eduForm, setEduForm] = useState({ institutionId: '', gradYear: '', diplomaNumber: '' });
  const [specForm, setSpecForm] = useState({ specialtyId: '', startDate: '' });

  // Casting Form
  const [castingActorId, setCastingActorId] = useState('');
  const [castingRoleId, setCastingRoleId] = useState('');
 
  // Status indicators
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Auth check
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    const token = localStorage.getItem('token');
    if (!storedUser || !token) {
      router.push('/login');
      return;
    }
    const parsedUser = JSON.parse(storedUser);
    if (!parsedUser.rights.includes('MANAGE_EMPLOYEES')) {
      router.push('/login');
      return;
    }
    setUser(parsedUser);
  }, [router]);

  useEffect(() => {
    if (selectedEmployee) {
      setActorProfileForm({
        voiceTypeId: selectedEmployee.actorProfile?.voiceTypeId?.toString() || '',
        height: selectedEmployee.actorProfile?.height?.toString() || '',
        specialNotes: selectedEmployee.actorProfile?.specialNotes || '',
      });
      setDirectorProfileForm({
        directedPlaysCount: selectedEmployee.directorProfile?.directedPlaysCount?.toString() || '',
        preferredStyle: selectedEmployee.directorProfile?.preferredStyle || '',
      });
      setLightProfileForm({
        consoleType: selectedEmployee.lightProfile?.consoleType || '',
        experienceYears: selectedEmployee.lightProfile?.experienceYears?.toString() || '',
      });
    }
  }, [selectedEmployee]);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 6000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  const fetchData = async () => {
    try {
      const [empRes, actRes, voiceRes, rankRes, instRes, specRes, perfRes, rolesRes, assignRes, pgRes] = await Promise.all([
        api.get<Employee[]>('/employees'),
        api.get<Employee[]>('/employees/actors'),
        api.get<VoiceType[]>('/employees/voice-types'),
        api.get<Rank[]>('/employees/ranks'),
        api.get<EducationInstitution[]>('/employees/institutions'),
        api.get<Specialty[]>('/employees/specialties'),
        api.get<Performance[]>('/repertoire/performances'),
        api.get<PerformanceRole[]>('/casting/roles'),
        api.get<any[]>('/casting/assignments'),
        api.get<any[]>('/casting/production-groups'),
      ]);

      setEmployees(empRes.data);
      setActors(actRes.data);
      setVoiceTypes(voiceRes.data);
      setRanks(rankRes.data);
      setInstitutions(instRes.data);
      setSpecialties(specRes.data);
      setPerformances(perfRes.data);
      setRoles(rolesRes.data);
      setActorAssignments(assignRes.data);
      setProductionGroupAssignments(pgRes.data);

      if (empRes.data.length > 0 && !selectedEmployee) {
        setSelectedEmployee(empRes.data[0]);
      }
    } catch (err) {
      console.error('Error fetching HR data:', err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter roles based on selected performance in casting panel
  const availableRoles = roles.filter(
    (r) => r.performanceId === Number(selectedCastingPerfId),
  );

  // Filter specialties based on selected employee in production group assignment
  const selectedProdGroupEmp = employees.find((e) => e.id === Number(prodGroupEmployeeId));
  const availableSpecialties = selectedProdGroupEmp
    ? selectedProdGroupEmp.specialties?.map((s) => s.specialty) || []
    : specialties;

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  // Add employee
  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setIsSubmitting(true);

    try {
      const response = await api.post<Employee>('/employees', newEmp);
      setSuccess('Сотрудник успешно создан!');
      setNewEmp({
        lastName: '',
        firstName: '',
        middleName: '',
        gender: 'М',
        birthDate: '',
        phone: '',
        hireDate: '',
        status: 'ACTIVE',
      });
      setShowAddEmpForm(false);
      await fetchData();
      setSelectedEmployee(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Не удалось создать сотрудника');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Update actor profile
  const handleActorProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee) return;
    setError(null);
    setSuccess(null);
    setIsSubmitting(true);

    try {
      await api.post(`/employees/${selectedEmployee.id}/actor-profile`, {
        voiceTypeId: Number(actorProfileForm.voiceTypeId),
        height: Number(actorProfileForm.height),
        specialNotes: actorProfileForm.specialNotes,
      });
      setSuccess('Актерский профиль сохранен!');
      await fetchData();
      // reload selected employee details
      const updated = await api.get<Employee>(`/employees/${selectedEmployee.id}`);
      setSelectedEmployee(updated.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Не удалось обновить профиль актера');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Add rank
  const handleAddRankSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee) return;
    setError(null);
    setSuccess(null);
    setIsSubmitting(true);

    try {
      await api.post(`/employees/${selectedEmployee.id}/ranks`, {
        rankId: Number(rankForm.rankId),
        awardDate: rankForm.awardDate,
        certificateNumber: rankForm.certificateNumber,
      });
      setSuccess('Почетное звание добавлено сотруднику!');
      setRankForm({ rankId: '', awardDate: '', certificateNumber: '' });
      await fetchData();
      const updated = await api.get<Employee>(`/employees/${selectedEmployee.id}`);
      setSelectedEmployee(updated.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Не удалось добавить звание');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Add education
  const handleAddEduSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee) return;
    setError(null);
    setSuccess(null);
    setIsSubmitting(true);

    try {
      await api.post(`/employees/${selectedEmployee.id}/education`, {
        institutionId: Number(eduForm.institutionId),
        gradYear: Number(eduForm.gradYear),
        diplomaNumber: eduForm.diplomaNumber,
      });
      setSuccess('Диплом успешно прикреплен!');
      setEduForm({ institutionId: '', gradYear: '', diplomaNumber: '' });
      await fetchData();
      const updated = await api.get<Employee>(`/employees/${selectedEmployee.id}`);
      setSelectedEmployee(updated.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Не удалось прикрепить образование');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Add specialty
  const handleAddSpecSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee) return;
    setError(null);
    setSuccess(null);
    setIsSubmitting(true);

    try {
      await api.post(`/employees/${selectedEmployee.id}/specialties`, {
        specialtyId: Number(specForm.specialtyId),
        startDate: specForm.startDate,
      });
      setSuccess('Специальность успешно назначена сотруднику!');
      setSpecForm({ specialtyId: '', startDate: '' });
      await fetchData();
      const updated = await api.get<Employee>(`/employees/${selectedEmployee.id}`);
      setSelectedEmployee(updated.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Не удалось назначить специальность');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Update director profile
  const handleDirectorProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee) return;
    setError(null);
    setSuccess(null);
    setIsSubmitting(true);

    try {
      await api.post(`/employees/${selectedEmployee.id}/director-profile`, {
        directedPlaysCount: Number(directorProfileForm.directedPlaysCount),
        preferredStyle: directorProfileForm.preferredStyle,
      });
      setSuccess('Режиссерский профиль сохранен!');
      await fetchData();
      const updated = await api.get<Employee>(`/employees/${selectedEmployee.id}`);
      setSelectedEmployee(updated.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Не удалось обновить профиль режиссера');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Update light profile
  const handleLightProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEmployee) return;
    setError(null);
    setSuccess(null);
    setIsSubmitting(true);

    try {
      await api.post(`/employees/${selectedEmployee.id}/light-profile`, {
        consoleType: lightProfileForm.consoleType,
        experienceYears: Number(lightProfileForm.experienceYears),
      });
      setSuccess('Профиль световика сохранен!');
      await fetchData();
      const updated = await api.get<Employee>(`/employees/${selectedEmployee.id}`);
      setSelectedEmployee(updated.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Не удалось обновить профиль световика');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Update status
  const handleStatusChange = async (newStatus: string) => {
    if (!selectedEmployee) return;
    setError(null);
    setSuccess(null);
    try {
      await api.put(`/employees/${selectedEmployee.id}`, { status: newStatus });
      setSuccess('Статус сотрудника успешно изменен!');
      await fetchData();
      const updated = await api.get<Employee>(`/employees/${selectedEmployee.id}`);
      setSelectedEmployee(updated.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Не удалось обновить статус');
    }
  };

  // Assign actor to role (Casting)
  const handleCastingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setIsSubmitting(true);

    try {
      await api.post('/casting/assignments', {
        employeeId: Number(castingActorId),
        roleId: Number(castingRoleId),
      });
      setSuccess('Успешно! Актер назначен на роль в спектакле.');
      setCastingActorId('');
      setCastingRoleId('');
      await fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Конфликт кастинга');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Assign production group
  const handleProdGroupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setIsSubmitting(true);

    try {
      await api.post('/casting/production-groups', {
        employeeId: Number(prodGroupEmployeeId),
        specialtyId: Number(prodGroupSpecialtyId),
        performanceId: Number(selectedCastingPerfId),
      });
      setSuccess('Успешно! Сотрудник назначен в постановочную группу.');
      setProdGroupEmployeeId('');
      setProdGroupSpecialtyId('');
      await fetchData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Ошибка назначения в постановочную группу');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Remove actor assignment
  const handleRemoveActorAssignment = async (employeeId: number, roleId: number) => {
    setError(null);
    setSuccess(null);
    try {
      await api.delete(`/casting/assignments/${employeeId}/${roleId}`);
      setSuccess('Утверждение на роль успешно отменено.');
      await fetchData();
      if (selectedEmployee && selectedEmployee.id === employeeId) {
        const updated = await api.get<Employee>(`/employees/${employeeId}`);
        setSelectedEmployee(updated.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Не удалось отменить утверждение на роль');
    }
  };

  // Remove production group assignment
  const handleRemoveProdGroupAssignment = async (employeeId: number, specialtyId: number, performanceId: number) => {
    setError(null);
    setSuccess(null);
    try {
      await api.delete(`/casting/production-groups/${employeeId}/${specialtyId}/${performanceId}`);
      setSuccess('Назначение в постановочную группу успешно отменено.');
      await fetchData();
      if (selectedEmployee && selectedEmployee.id === employeeId) {
        const updated = await api.get<Employee>(`/employees/${employeeId}`);
        setSelectedEmployee(updated.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Не удалось отменить назначение');
    }
  };

  // Categorize employees
  const actorGroup = employees.filter((emp) =>
    emp.actorProfile || 
    emp.specialties?.some(s => {
      const name = s.specialty.name.toLowerCase();
      return name.includes('актер') || name.includes('актёр') || s.specialty.category?.name === 'Артисты';
    })
  );

  const directorGroup = employees.filter((emp) =>
    emp.directorProfile ||
    emp.specialties?.some(s => s.specialty.name.toLowerCase().includes('режиссер'))
  );

  const lightGroup = employees.filter((emp) =>
    emp.lightProfile ||
    emp.specialties?.some(s => s.specialty.name.toLowerCase().includes('свет'))
  );

  const otherGroup = employees.filter((emp) =>
    !actorGroup.some(a => a.id === emp.id) &&
    !directorGroup.some(d => d.id === emp.id) &&
    !lightGroup.some(l => l.id === emp.id)
  );

  const isActor = !!selectedEmployee && (!!selectedEmployee.actorProfile || selectedEmployee.specialties?.some(s => s.specialty.name.toLowerCase().includes('актер') || s.specialty.category?.name === 'Артисты'));
  const isDirector = !!selectedEmployee && (!!selectedEmployee.directorProfile || selectedEmployee.specialties?.some(s => s.specialty.name.toLowerCase().includes('режиссер')));
  const isLight = !!selectedEmployee && (!!selectedEmployee.lightProfile || selectedEmployee.specialties?.some(s => s.specialty.name.toLowerCase().includes('свет')));

  if (!user) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-950">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-amber-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/30 backdrop-blur-md sticky top-0 z-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500 font-black text-slate-950">
                T
              </div>
              <span className="text-xl font-bold tracking-tight text-white">
                Теат<span className="text-amber-500 font-extrabold">PRO</span>
                <span className="ml-2 text-xs font-semibold text-slate-500 uppercase tracking-widest border-l border-slate-800 pl-2">Кадры и Труппа</span>
              </span>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden md:flex items-center gap-2 rounded-xl bg-slate-900 border border-slate-800 px-3 py-1.5 text-xs text-slate-300">
                <UserIcon className="h-4.5 w-4.5 text-amber-500" />
                <span className="font-semibold">{user.fullName}</span>
                <span className="text-slate-600">|</span>
                <span className="text-slate-500">Отдел кадров</span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-xl bg-slate-900 border border-slate-800 px-3.5 py-1.5 text-xs font-bold text-slate-400 hover:text-white hover:border-slate-700 transition-all active:scale-95"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Выйти</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* Top-Level Mode Selector (Segmented Control) */}
        <div className="flex bg-slate-900/80 p-1.5 rounded-2xl border border-slate-800/80 gap-1.5 w-fit mb-8">
          <button
            type="button"
            onClick={() => setActiveHRMode('database')}
            className={`py-2 px-4 rounded-xl text-xs font-bold transition-all duration-200 outline-none select-none ${
              activeHRMode === 'database'
                ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/10'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
            }`}
          >
            База сотрудников
          </button>
          <button
            type="button"
            onClick={() => setActiveHRMode('casting')}
            className={`py-2 px-4 rounded-xl text-xs font-bold transition-all duration-200 outline-none select-none ${
              activeHRMode === 'casting'
                ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/10'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
            }`}
          >
            Кастинг и назначения
          </button>
        </div>

        {activeHRMode === 'database' ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fadeIn">
          
          {/* Column 1: Employee List */}
          <div className="lg:col-span-1 space-y-6">
            <div className="rounded-3xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-xl">
              <div className="flex items-center justify-between mb-4 border-b border-slate-800/80 pb-3">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Users className="h-4.5 w-4.5 text-amber-500" />
                  Сотрудники ({employees.length})
                </h3>
                <button
                  onClick={() => setShowAddEmpForm(!showAddEmpForm)}
                  className="flex items-center gap-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-2.5 py-1.5 rounded-xl text-xs transition-colors"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Добавить
                </button>
              </div>

              {showAddEmpForm ? (
                <form onSubmit={handleAddEmployee} className="space-y-3 p-3 bg-slate-950/40 rounded-2xl border border-slate-800/60 mb-4 text-xs">
                  <h4 className="font-bold text-white mb-2">Новый сотрудник</h4>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Фамилия"
                      required
                      value={newEmp.lastName}
                      onChange={(e) => setNewEmp({ ...newEmp, lastName: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-white outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Имя"
                      required
                      value={newEmp.firstName}
                      onChange={(e) => setNewEmp({ ...newEmp, firstName: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-white outline-none"
                    />
                  </div>
                  <input
                    type="text"
                    placeholder="Отчество (необязательно)"
                    value={newEmp.middleName}
                    onChange={(e) => setNewEmp({ ...newEmp, middleName: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white outline-none"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={newEmp.gender}
                      onChange={(e) => setNewEmp({ ...newEmp, gender: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-white outline-none"
                    >
                      <option value="М">Мужской (М)</option>
                      <option value="Ж">Женский (Ж)</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Телефон"
                      required
                      value={newEmp.phone}
                      onChange={(e) => setNewEmp({ ...newEmp, phone: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-white outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-[10px] text-slate-500 block mb-0.5">Дата рождения:</span>
                      <input
                        type="date"
                        required
                        value={newEmp.birthDate}
                        onChange={(e) => setNewEmp({ ...newEmp, birthDate: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white outline-none"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block mb-0.5">Дата найма:</span>
                      <input
                        type="date"
                        required
                        value={newEmp.hireDate}
                        onChange={(e) => setNewEmp({ ...newEmp, hireDate: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white outline-none"
                      />
                    </div>
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex-1 bg-amber-500 text-slate-950 py-2 rounded-lg font-bold hover:bg-amber-400 transition-colors"
                    >
                      Сохранить
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowAddEmpForm(false)}
                      className="border border-slate-800 hover:border-slate-700 py-2 px-3 rounded-lg font-bold"
                    >
                      Отмена
                    </button>
                  </div>
                </form>
              ) : null}

              <div className="flex border-b border-slate-800 mb-4 text-[10px] font-semibold text-slate-400">
                <button
                  type="button"
                  onClick={() => setActiveTab('actors')}
                  className={`flex-1 py-2 text-center border-b-2 transition-all ${
                    activeTab === 'actors' ? 'border-amber-500 text-amber-500 font-bold' : 'border-transparent hover:text-white'
                  }`}
                >
                  Актеры ({actorGroup.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('directors')}
                  className={`flex-1 py-2 text-center border-b-2 transition-all ${
                    activeTab === 'directors' ? 'border-amber-500 text-amber-500 font-bold' : 'border-transparent hover:text-white'
                  }`}
                >
                  Режиссеры ({directorGroup.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('lights')}
                  className={`flex-1 py-2 text-center border-b-2 transition-all ${
                    activeTab === 'lights' ? 'border-amber-500 text-amber-500 font-bold' : 'border-transparent hover:text-white'
                  }`}
                >
                  Свет ({lightGroup.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('others')}
                  className={`flex-1 py-2 text-center border-b-2 transition-all ${
                    activeTab === 'others' ? 'border-amber-500 text-amber-500 font-bold' : 'border-transparent hover:text-white'
                  }`}
                >
                  Другие ({otherGroup.length})
                </button>
              </div>

              <div className="space-y-2 max-h-[450px] overflow-y-auto pr-1">
                {(activeTab === 'actors' ? actorGroup :
                  activeTab === 'directors' ? directorGroup :
                  activeTab === 'lights' ? lightGroup : otherGroup).map((emp) => {
                  const isSelected = selectedEmployee?.id === emp.id;
                  const isActor = emp.actorProfile || emp.specialties?.some(s => s.specialty.name.toLowerCase().includes('актер') || s.specialty.category?.name === 'Артисты');
                  const isDirector = emp.directorProfile || emp.specialties?.some(s => s.specialty.name.toLowerCase().includes('режиссер'));
                  const isLight = emp.lightProfile || emp.specialties?.some(s => s.specialty.name.toLowerCase().includes('свет'));
                  
                  return (
                    <button
                      key={emp.id}
                      onClick={() => { setSelectedEmployee(emp); setError(null); setSuccess(null); }}
                      className={`w-full text-left p-3 rounded-2xl border transition-all text-xs flex justify-between items-center ${
                        isSelected
                          ? 'bg-amber-500/10 border-amber-500 text-white shadow-lg'
                          : 'bg-slate-950/40 border-slate-800/80 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div>
                        <h4 className="font-bold text-sm">
                          {emp.lastName} {emp.firstName}
                        </h4>
                        <span className="text-slate-500 mt-1 block">
                          {emp.specialties && emp.specialties.length > 0
                            ? emp.specialties.map((s) => s.specialty.name).join(', ')
                            : 'Специальность не указана'}
                        </span>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0 ml-2">
                        {isActor && (
                          <span className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 rounded text-[9px] font-bold">
                            Актер
                          </span>
                        )}
                        {isDirector && (
                          <span className="bg-amber-500/15 text-amber-500 border border-amber-500/30 px-1.5 py-0.5 rounded text-[9px] font-bold">
                            Режиссер
                          </span>
                        )}
                        {isLight && (
                          <span className="bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 px-1.5 py-0.5 rounded text-[9px] font-bold">
                            Световик
                          </span>
                        )}
                        {emp.status === 'ON_TOUR' && (
                          <span className="bg-amber-600/20 text-amber-400 border border-amber-600/30 px-1.5 py-0.5 rounded text-[9px] font-semibold">
                            В гастролях
                          </span>
                        )}
                        {emp.status === 'SICK' && (
                          <span className="bg-rose-500/20 text-rose-400 border border-rose-500/30 px-1.5 py-0.5 rounded text-[9px] font-semibold">
                            Больничный
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Column 2 & 3: Selected Employee Card & Modifiers */}
          <div className="lg:col-span-2 space-y-6">
            {selectedEmployee ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Employee Info Card */}
                  <div className="rounded-3xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-xl space-y-4">
                    <div className="flex items-center gap-3 border-b border-slate-800/80 pb-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-800 text-amber-500">
                        <Info className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-white">Карточка сотрудника</h3>
                        <span className="text-xs text-slate-500">ID: {selectedEmployee.id}</span>
                      </div>
                    </div>

                    <div className="space-y-2.5 text-xs text-slate-300">
                      <div className="flex justify-between">
                        <span className="text-slate-500">ФИО:</span>
                        <span className="font-bold text-white">
                          {selectedEmployee.lastName} {selectedEmployee.firstName} {selectedEmployee.middleName || ''}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Пол:</span>
                        <span className="font-medium">{selectedEmployee.gender === 'М' ? 'Мужской' : 'Женский'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Дата рождения:</span>
                        <span className="font-mono">{new Date(selectedEmployee.birthDate).toLocaleDateString('ru-RU')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Телефон:</span>
                        <span className="font-mono">{selectedEmployee.phone}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Дата найма:</span>
                        <span className="font-mono">{new Date(selectedEmployee.hireDate).toLocaleDateString('ru-RU')}</span>
                      </div>

                      {/* Status Selector */}
                      <div className="flex justify-between items-center border-t border-slate-800/80 pt-3 mt-3">
                        <span className="text-slate-500">Текущий статус:</span>
                        <select
                          value={selectedEmployee.status}
                          onChange={(e) => handleStatusChange(e.target.value)}
                          className="bg-slate-950 border border-slate-800 rounded-lg p-1.5 px-2.5 text-white outline-none text-xs font-bold"
                        >
                          <option value="ACTIVE">Активен</option>
                          <option value="ON_TOUR">На гастролях</option>
                          <option value="SICK">На больничном</option>
                        </select>
                      </div>

                    {/* Specialties list */}
                    <div className="border-t border-slate-800/80 pt-3 mt-3">
                      <span className="text-slate-500 block mb-1">Специальности:</span>
                      {selectedEmployee.specialties && selectedEmployee.specialties.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5 mt-1">
                          {selectedEmployee.specialties.map((s, idx) => (
                            <span key={idx} className="bg-slate-950 border border-slate-800 text-[10px] text-slate-300 px-2 py-0.5 rounded font-medium">
                              {s.specialty.name}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-slate-500 italic">Специальности не назначены</span>
                      )}
                    </div>

                    {/* Ranks list */}
                    <div className="border-t border-slate-800/80 pt-3">
                      <span className="text-slate-500 block mb-1">Почетные звания:</span>
                      {selectedEmployee.ranks && selectedEmployee.ranks.length > 0 ? (
                        <div className="space-y-1 mt-1">
                          {selectedEmployee.ranks.map((r, idx) => (
                            <div key={idx} className="flex justify-between items-center bg-slate-950/40 border border-slate-800/80 p-2 rounded-lg">
                              <span className="font-bold text-white">{r.rank.name}</span>
                              <span className="text-[10px] text-slate-500 font-mono">Свидетельство: {r.certificateNumber}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="text-slate-500 italic">Звания отсутствуют</span>
                      )}
                    </div>

                    {/* Education institution */}
                    <div className="border-t border-slate-800/80 pt-3">
                      <span className="text-slate-500 block mb-1">Образование:</span>
                      {selectedEmployee.educations && selectedEmployee.educations.length > 0 ? (
                        <div className="space-y-1.5 mt-1">
                          {selectedEmployee.educations.map((e, idx) => (
                            <div key={idx} className="bg-slate-950/40 border border-slate-800/80 p-2 rounded-lg space-y-0.5">
                              <div className="flex justify-between font-bold text-white">
                                <span>{e.institution.name}</span>
                                <span className="text-slate-400 font-mono">{e.gradYear} г.</span>
                              </div>
                              <div className="text-[10px] text-slate-500 flex justify-between">
                                <span>{e.institution.city}, {e.institution.country}</span>
                                <span>Диплом: {e.diplomaNumber}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <span className="text-slate-500 italic">Информация об образовании отсутствует</span>
                      )}
                    </div>

                    {/* Actor assignments */}
                    {selectedEmployee.actorProfile && (
                      <div className="border-t border-slate-800/80 pt-3">
                        <span className="text-slate-500 block mb-1">Утвержденные роли в спектаклях:</span>
                        {selectedEmployee.assignments && selectedEmployee.assignments.length > 0 ? (
                          <div className="space-y-1.5 mt-1">
                            {selectedEmployee.assignments.map((a, idx) => (
                              <div key={idx} className="bg-slate-950/40 border border-slate-800/80 p-2 rounded-lg text-slate-300">
                                <div className="font-bold text-white">
                                  Спектакль: <span className="text-amber-500">{a.role?.performance?.name}</span>
                                </div>
                                <div className="text-[10px] text-slate-400 mt-0.5">
                                  Роль: {a.role?.roleName} ({a.role?.characterType})
                                </div>
                                <div className="text-[9px] text-slate-500 mt-0.5 font-mono">
                                  Утвержден: {new Date(a.assignmentDate).toLocaleDateString('ru-RU')}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="text-slate-500 italic text-[11px]">Роли не назначены</span>
                        )}
                      </div>
                    )}

                    {/* Production group assignments */}
                    {selectedEmployee.specialties && selectedEmployee.specialties.some(s => s.specialty.category?.name === 'Постановочная группа' || s.specialty.name.toLowerCase().includes('режиссер') || s.specialty.name.toLowerCase().includes('звук') || s.specialty.name.toLowerCase().includes('свет')) && (
                      <div className="border-t border-slate-800/80 pt-3">
                        <span className="text-slate-500 block mb-1">Участие в постановочных группах:</span>
                        {selectedEmployee.productionGroups && selectedEmployee.productionGroups.length > 0 ? (
                          <div className="space-y-1.5 mt-1">
                            {selectedEmployee.productionGroups.map((pg, idx) => (
                              <div key={idx} className="bg-slate-950/40 border border-slate-800/80 p-2 rounded-lg text-slate-300">
                                <div className="font-bold text-white">
                                  Спектакль: <span className="text-amber-500">{pg.performance?.name}</span>
                                </div>
                                <div className="text-[10px] text-slate-400 mt-0.5">
                                  Специальность: {pg.employeeSpecialty?.specialty?.name}
                                </div>
                                <div className="text-[9px] text-slate-500 mt-0.5 font-mono">
                                  Назначен: {new Date(pg.assignmentDate).toLocaleDateString('ru-RU')}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="text-slate-500 italic text-[11px]">Назначения отсутствуют</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Modifiers form inputs */}
                <div className="space-y-6">
                  
                  {/* Custom profile forms based on employee roles */}
                  {isActor && (
                    <div className="rounded-3xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-xl space-y-3">
                      <h4 className="text-sm font-bold text-white flex items-center gap-1.5 border-b border-slate-800 pb-2">
                        <Theater className="h-4 w-4 text-emerald-400" />
                        Актерский профиль
                      </h4>
                      {selectedEmployee.actorProfile ? (
                        <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-2xl p-3.5 space-y-1.5 text-xs">
                          <div className="flex justify-between">
                            <span className="text-slate-400">Тип голоса:</span>
                            <span className="font-bold text-white">{selectedEmployee.actorProfile.voiceType?.description}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Рост:</span>
                            <span className="font-bold text-white">{selectedEmployee.actorProfile.height} см</span>
                          </div>
                          {selectedEmployee.actorProfile.specialNotes && (
                            <div className="border-t border-slate-800/80 pt-2 mt-1.5">
                              <span className="text-slate-500 block">Особые приметы:</span>
                              <p className="text-amber-500 font-medium mt-0.5">{selectedEmployee.actorProfile.specialNotes}</p>
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500 italic block">Характеристики актера не заполнены.</span>
                      )}

                      <form onSubmit={handleActorProfileSubmit} className="space-y-2.5 text-xs pt-1.5">
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            required
                            value={actorProfileForm.voiceTypeId}
                            onChange={(e) => setActorProfileForm({ ...actorProfileForm, voiceTypeId: e.target.value })}
                            className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-white outline-none"
                          >
                            <option value="">Голос</option>
                            {voiceTypes.map((v) => (
                              <option key={v.id} value={v.id}>{v.description}</option>
                            ))}
                          </select>
                          <input
                            type="number"
                            placeholder="Рост (см)"
                            required
                            value={actorProfileForm.height}
                            onChange={(e) => setActorProfileForm({ ...actorProfileForm, height: e.target.value })}
                            className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-white outline-none"
                          />
                        </div>
                        <input
                          type="text"
                          placeholder="Особые приметы"
                          value={actorProfileForm.specialNotes}
                          onChange={(e) => setActorProfileForm({ ...actorProfileForm, specialNotes: e.target.value })}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white outline-none"
                        />
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-1.5 rounded-lg text-xs transition-colors"
                        >
                          Сохранить профиль актера
                        </button>
                      </form>
                    </div>
                  )}

                  {isDirector && (
                    <div className="rounded-3xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-xl space-y-3">
                      <h4 className="text-sm font-bold text-white flex items-center gap-1.5 border-b border-slate-800 pb-2">
                        <Theater className="h-4 w-4 text-amber-500" />
                        Режиссерский профиль
                      </h4>
                      {selectedEmployee.directorProfile ? (
                        <div className="bg-amber-500/5 border border-amber-500/10 rounded-2xl p-3.5 space-y-1.5 text-xs">
                          <div className="flex justify-between">
                            <span className="text-slate-400">Количество постановок:</span>
                            <span className="font-bold text-white">{selectedEmployee.directorProfile.directedPlaysCount}</span>
                          </div>
                          {selectedEmployee.directorProfile.preferredStyle && (
                            <div className="border-t border-slate-800/80 pt-2 mt-1.5">
                              <span className="text-slate-500 block">Режиссерский стиль:</span>
                              <p className="text-amber-500 font-medium mt-0.5">{selectedEmployee.directorProfile.preferredStyle}</p>
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500 italic block">Характеристики режиссера не заполнены.</span>
                      )}

                      <form onSubmit={handleDirectorProfileSubmit} className="space-y-2.5 text-xs pt-1.5">
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="number"
                            placeholder="Постановок"
                            required
                            value={directorProfileForm.directedPlaysCount}
                            onChange={(e) => setDirectorProfileForm({ ...directorProfileForm, directedPlaysCount: e.target.value })}
                            className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-white outline-none"
                          />
                          <input
                            type="text"
                            placeholder="Стиль (напр. Классика)"
                            value={directorProfileForm.preferredStyle}
                            onChange={(e) => setDirectorProfileForm({ ...directorProfileForm, preferredStyle: e.target.value })}
                            className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-white outline-none"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-1.5 rounded-lg text-xs transition-colors"
                        >
                          Сохранить профиль режиссера
                        </button>
                      </form>
                    </div>
                  )}

                  {isLight && (
                    <div className="rounded-3xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-xl space-y-3">
                      <h4 className="text-sm font-bold text-white flex items-center gap-1.5 border-b border-slate-800 pb-2">
                        <Theater className="h-4 w-4 text-cyan-400" />
                        Профиль световика
                      </h4>
                      {selectedEmployee.lightProfile ? (
                        <div className="bg-cyan-500/5 border border-cyan-500/10 rounded-2xl p-3.5 space-y-1.5 text-xs">
                          <div className="flex justify-between">
                            <span className="text-slate-400">Световой пульт:</span>
                            <span className="font-bold text-white">{selectedEmployee.lightProfile.consoleType || 'Не указан'}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Стаж работы:</span>
                            <span className="font-bold text-white">{selectedEmployee.lightProfile.experienceYears} лет</span>
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500 italic block">Характеристики световика не заполнены.</span>
                      )}

                      <form onSubmit={handleLightProfileSubmit} className="space-y-2.5 text-xs pt-1.5">
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            placeholder="Световой пульт"
                            value={lightProfileForm.consoleType}
                            onChange={(e) => setLightProfileForm({ ...lightProfileForm, consoleType: e.target.value })}
                            className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-white outline-none"
                          />
                          <input
                            type="number"
                            placeholder="Стаж (лет)"
                            required
                            value={lightProfileForm.experienceYears}
                            onChange={(e) => setLightProfileForm({ ...lightProfileForm, experienceYears: e.target.value })}
                            className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-white outline-none"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="w-full bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold py-1.5 rounded-lg text-xs transition-colors"
                        >
                          Сохранить профиль световика
                        </button>
                      </form>
                    </div>
                  )}

                  {!isActor && !isDirector && !isLight && (
                    <div className="rounded-3xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-xl text-center py-8 text-xs">
                      <Users className="mx-auto h-8 w-8 text-slate-600 mb-2" />
                      <span className="text-slate-500 italic block">
                        Для данной группы сотрудников нет дополнительных параметров профиля.
                      </span>
                    </div>
                  )}

                  {/* Add Rank form */}
                  <div className="rounded-3xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-xl space-y-3">
                    <h4 className="text-sm font-bold text-white flex items-center gap-1.5 border-b border-slate-800 pb-2">
                      <Award className="h-4 w-4 text-amber-500" />
                      Присвоение звания
                    </h4>
                    <form onSubmit={handleAddRankSubmit} className="space-y-2 text-xs">
                      <select
                        required
                        value={rankForm.rankId}
                        onChange={(e) => setRankForm({ ...rankForm, rankId: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white outline-none"
                      >
                        <option value="">-- Выберите звание --</option>
                        {ranks.map((r) => (
                          <option key={r.id} value={r.id}>{r.name}</option>
                        ))}
                      </select>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="date"
                          required
                          value={rankForm.awardDate}
                          onChange={(e) => setRankForm({ ...rankForm, awardDate: e.target.value })}
                          className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-white outline-none"
                        />
                        <input
                          type="text"
                          placeholder="Номер свидетельства"
                          required
                          value={rankForm.certificateNumber}
                          onChange={(e) => setRankForm({ ...rankForm, certificateNumber: e.target.value })}
                          className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-white outline-none"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-1.5 rounded-lg text-xs transition-colors"
                      >
                        Добавить звание
                      </button>
                    </form>
                  </div>

                  {/* Add Education form */}
                  <div className="rounded-3xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-xl space-y-3">
                    <h4 className="text-sm font-bold text-white flex items-center gap-1.5 border-b border-slate-800 pb-2">
                      <GraduationCap className="h-4 w-4 text-cyan-400" />
                      Образование и дипломы
                    </h4>
                    <form onSubmit={handleAddEduSubmit} className="space-y-2 text-xs">
                      <select
                        required
                        value={eduForm.institutionId}
                        onChange={(e) => setEduForm({ ...eduForm, institutionId: e.target.value })}
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-white outline-none"
                      >
                        <option value="">-- Выберите учебное заведение --</option>
                        {institutions.map((i) => (
                          <option key={i.id} value={i.id}>{i.name} ({i.city})</option>
                        ))}
                      </select>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="number"
                          placeholder="Год выпуска"
                          required
                          value={eduForm.gradYear}
                          onChange={(e) => setEduForm({ ...eduForm, gradYear: e.target.value })}
                          className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-white outline-none"
                        />
                        <input
                          type="text"
                          placeholder="Номер диплома"
                          required
                          value={eduForm.diplomaNumber}
                          onChange={(e) => setEduForm({ ...eduForm, diplomaNumber: e.target.value })}
                          className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-white outline-none"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold py-1.5 rounded-lg text-xs transition-colors"
                      >
                        Зарегистрировать диплом
                      </button>
                    </form>
                  </div>

                  {/* Add Specialty form */}
                  <div className="rounded-3xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-xl space-y-3">
                    <h4 className="text-sm font-bold text-white flex items-center gap-1.5 border-b border-slate-800 pb-2">
                      <Briefcase className="h-4 w-4 text-slate-400" />
                      Специальности и кадры
                    </h4>
                    <form onSubmit={handleAddSpecSubmit} className="space-y-2 text-xs">
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          required
                          value={specForm.specialtyId}
                          onChange={(e) => setSpecForm({ ...specForm, specialtyId: e.target.value })}
                          className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-white outline-none"
                        >
                          <option value="">Специальность</option>
                          {specialties.map((s) => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                          ))}
                        </select>
                        <input
                          type="date"
                          required
                          value={specForm.startDate}
                          onChange={(e) => setSpecForm({ ...specForm, startDate: e.target.value })}
                          className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-white outline-none"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full bg-slate-700 hover:bg-slate-600 text-white font-bold py-1.5 rounded-lg text-xs transition-colors"
                      >
                        Добавить специальность
                      </button>
                    </form>
                  </div>

                </div>
              </div>
            ) : (
              <div className="rounded-3xl border border-slate-800 bg-slate-900/20 py-32 text-center">
                <Users className="mx-auto h-12 w-12 text-slate-600 mb-4" />
                <h3 className="text-lg font-bold text-white">Сотрудник не выбран</h3>
                <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
                  Выберите сотрудника в левом списке, чтобы просмотреть его карточку, добавить звания, дипломы или специальности.
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-8 animate-fadeIn">
          {/* Performance Selector Card */}
          <div className="rounded-3xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-xl space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2.5">
              <Theater className="h-5 w-5 text-amber-500" />
              Выберите спектакль для работы с кастингом
            </h3>
            <select
              value={selectedCastingPerfId}
              onChange={(e) => {
                const val = e.target.value;
                setSelectedCastingPerfId(val);
                setCastingActorId('');
                setCastingRoleId('');
                setProdGroupEmployeeId('');
                setProdGroupSpecialtyId('');
              }}
              className="w-full md:w-1/2 bg-slate-950 border border-slate-800 rounded-xl p-3 text-white outline-none font-bold"
            >
              <option value="">-- Выберите спектакль --</option>
              {performances.map((perf) => (
                <option key={perf.id} value={perf.id}>
                  {perf.name}
                </option>
              ))}
            </select>
          </div>

          {selectedCastingPerfId === '' ? (
            /* Placeholder state */
            <div className="rounded-3xl border border-slate-800 bg-slate-900/20 py-32 text-center animate-fadeIn">
              <Theater className="mx-auto h-12 w-12 text-slate-600 mb-4" />
              <h3 className="text-lg font-bold text-white">Спектакль не выбран</h3>
              <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
                Выберите спектакль из списка выше, чтобы просмотреть его действующий кастинг, состав постановочной группы и добавить новые назначения.
              </p>
            </div>
          ) : (
            /* Selected Performance Workspace */
            (() => {
              const selectedPerf = performances.find((p) => p.id === Number(selectedCastingPerfId));
              if (!selectedPerf) return null;
              
              // Filter lists
              const filteredActors = actorAssignments.filter((a) => a.role?.performanceId === selectedPerf.id);
              const filteredProdGroup = productionGroupAssignments.filter((pg) => pg.performanceId === selectedPerf.id);

              return (
                <div className="space-y-8 animate-fadeIn">
                  {/* Performance Details Card */}
                  <div className="rounded-3xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-xl">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div>
                        <h4 className="text-lg font-extrabold text-white">{selectedPerf.name}</h4>
                        <p className="text-xs text-slate-400 mt-1">{selectedPerf.description || 'Описание отсутствует'}</p>
                      </div>
                      <div className="flex flex-wrap gap-2 text-xs">
                        <span className="bg-slate-950 border border-slate-800 text-slate-300 px-3 py-1 rounded-full">
                          Жанр: <strong className="text-white">{selectedPerf.genre?.name}</strong>
                        </span>
                        <span className="bg-slate-950 border border-slate-800 text-slate-300 px-3 py-1 rounded-full">
                          Аудитория: <strong className="text-white">{selectedPerf.audience?.name}</strong>
                        </span>
                        <span className="bg-slate-950 border border-slate-800 text-slate-300 px-3 py-1 rounded-full">
                          Длительность: <strong className="text-white">{selectedPerf.duration} мин</strong>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Form 1: Casting Actor to Role */}
                    <div className="rounded-3xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-xl space-y-4">
                      <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800/80 pb-3">
                        <Theater className="h-5 w-5 text-emerald-400" />
                        Утверждение актера на роль
                      </h3>
                      <form onSubmit={handleCastingSubmit} className="space-y-4 text-xs">
                        <div>
                          <label className="text-slate-400 block mb-1">Выберите актера:</label>
                          <select
                            required
                            value={castingActorId}
                            onChange={(e) => setCastingActorId(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white outline-none"
                          >
                            <option value="">-- Выберите актера --</option>
                            {actorGroup.map((act) => (
                              <option key={act.id} value={act.id}>
                                {act.lastName} {act.firstName} {act.middleName || ''} {act.status === 'ON_TOUR' ? '(В гастролях - заблокировано)' : act.status === 'SICK' ? '(На больничном)' : ''}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="text-slate-400 block mb-1">Выберите роль:</label>
                          <select
                            required
                            value={castingRoleId}
                            onChange={(e) => setCastingRoleId(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white outline-none"
                          >
                            <option value="">-- Выберите роль --</option>
                            {availableRoles.map((role) => (
                              <option key={role.id} value={role.id}>
                                {role.roleName} ({role.characterType})
                              </option>
                            ))}
                          </select>
                        </div>

                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-3 rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 active:scale-95"
                        >
                          <Plus className="h-4 w-4" />
                          Утвердить на роль
                        </button>
                      </form>
                    </div>

                    {/* Form 2: Production Group Assignment */}
                    <div className="rounded-3xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-xl space-y-4">
                      <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800/80 pb-3">
                        <Briefcase className="h-5 w-5 text-amber-500" />
                        Назначение в постановочную группу
                      </h3>
                      <form onSubmit={handleProdGroupSubmit} className="space-y-4 text-xs">
                        <div>
                          <label className="text-slate-400 block mb-1">Выберите сотрудника:</label>
                          <select
                            required
                            value={prodGroupEmployeeId}
                            onChange={(e) => {
                              setProdGroupEmployeeId(e.target.value);
                              setProdGroupSpecialtyId('');
                            }}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white outline-none"
                          >
                            <option value="">-- Выберите сотрудника --</option>
                            {employees
                              .filter((emp) => emp.specialties && emp.specialties.length > 0)
                              .map((emp) => (
                                <option key={emp.id} value={emp.id}>
                                  {emp.lastName} {emp.firstName} {emp.middleName || ''} ({emp.specialties?.map((s) => s.specialty.name).join(', ')}) {emp.status === 'ON_TOUR' ? '(В гастролях - заблокировано)' : emp.status === 'SICK' ? '(На больничном)' : ''}
                                </option>
                              ))}
                          </select>
                        </div>

                        <div>
                          <label className="text-slate-400 block mb-1">Выберите должность/специальность:</label>
                          <select
                            required
                            value={prodGroupSpecialtyId}
                            onChange={(e) => setProdGroupSpecialtyId(e.target.value)}
                            disabled={!prodGroupEmployeeId}
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white outline-none disabled:opacity-50"
                          >
                            <option value="">-- Выберите специальность --</option>
                            {availableSpecialties.map((spec) => (
                              <option key={spec.id} value={spec.id}>
                                {spec.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-3 rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 active:scale-95"
                        >
                          <Plus className="h-4 w-4" />
                          Назначить в группу
                        </button>
                      </form>
                    </div>
                  </div>

                  {/* Lists Section */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Registry 1: Active Casting Assignments */}
                    <div className="rounded-3xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-xl space-y-4">
                      <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800/80 pb-3">
                        <Users className="h-5 w-5 text-emerald-400" />
                        Действующий кастинг (актеры)
                      </h3>
                      <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                        {filteredActors.length === 0 ? (
                          <p className="text-slate-500 italic text-xs text-center py-8">Актеры на роли не назначены</p>
                        ) : (
                          filteredActors.map((assign, idx) => (
                            <div key={idx} className="flex justify-between items-center p-3.5 rounded-2xl border border-slate-800 bg-slate-950/40 text-xs animate-fadeIn">
                              <div className="space-y-1">
                                <h4 className="font-bold text-white">
                                  {assign.employee?.lastName} {assign.employee?.firstName} {assign.employee?.middleName || ''}
                                </h4>
                                <p className="text-[11px] text-slate-400">
                                  Роль: <span className="text-emerald-400 font-semibold">{assign.role?.roleName}</span> ({assign.role?.characterType})
                                </p>
                                <p className="text-[10px] text-slate-500 font-mono">
                                  Дата утверждения: {new Date(assign.assignmentDate).toLocaleDateString('ru-RU')}
                                </p>
                              </div>
                              <button
                                onClick={() => handleRemoveActorAssignment(assign.employeeId, assign.roleId)}
                                className="bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white border border-rose-500/20 px-3 py-1.5 rounded-xl font-bold transition-all text-[11px] shrink-0 ml-3 active:scale-95"
                              >
                                Снять с роли
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Registry 2: Active Production Group Assignments */}
                    <div className="rounded-3xl border border-slate-800 bg-slate-900/40 p-6 backdrop-blur-xl space-y-4">
                      <h3 className="text-base font-bold text-white flex items-center gap-2 border-b border-slate-800/80 pb-3">
                        <Users className="h-5 w-5 text-amber-500" />
                        Состав постановочной группы
                      </h3>
                      <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
                        {filteredProdGroup.length === 0 ? (
                          <p className="text-slate-500 italic text-xs text-center py-8">Постановочная группа пуста</p>
                        ) : (
                          filteredProdGroup.map((assign, idx) => (
                            <div key={idx} className="flex justify-between items-center p-3.5 rounded-2xl border border-slate-800 bg-slate-950/40 text-xs animate-fadeIn">
                              <div className="space-y-1">
                                <h4 className="font-bold text-white">
                                  {assign.employee?.lastName} {assign.employee?.firstName} {assign.employee?.middleName || ''}
                                </h4>
                                <p className="text-[11px] text-slate-400">
                                  Специальность: <span className="text-amber-400 font-semibold">{assign.employeeSpecialty?.specialty?.name || assign.specialty?.name}</span>
                                </p>
                                <p className="text-[10px] text-slate-500 font-mono">
                                  Дата утверждения: {new Date(assign.assignmentDate).toLocaleDateString('ru-RU')}
                                </p>
                              </div>
                              <button
                                onClick={() => handleRemoveProdGroupAssignment(assign.employeeId, assign.specialtyId, assign.performanceId)}
                                className="bg-rose-500/10 hover:bg-rose-500 text-rose-500 hover:text-white border border-rose-500/20 px-3 py-1.5 rounded-xl font-bold transition-all text-[11px] shrink-0 ml-3 active:scale-95"
                              >
                                Освободить
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()
          )}
        </div>
        )}
      </main>

      {/* Floating Toast Notifications */}
      {(error || success) && (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm w-full transition-all duration-300">
          {error && (
            <div className="flex items-start gap-3 rounded-2xl border border-rose-500/20 bg-slate-900/95 p-4 shadow-2xl shadow-rose-950/20 text-sm text-rose-400 backdrop-blur-md">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
              <div className="flex-1">
                <h5 className="font-bold">Ошибка</h5>
                <p className="mt-1 text-slate-300 text-xs">{error}</p>
              </div>
              <button
                onClick={() => setError(null)}
                className="text-slate-500 hover:text-slate-300 font-bold text-xs shrink-0 select-none ml-1 animate-pulse"
              >
                ✕
              </button>
            </div>
          )}
          {success && (
            <div className="flex items-start gap-3 rounded-2xl border border-emerald-500/20 bg-slate-900/95 p-4 shadow-2xl shadow-emerald-950/20 text-sm text-emerald-400 backdrop-blur-md">
              <CheckCircle className="h-5 w-5 shrink-0 mt-0.5" />
              <div className="flex-1">
                <h5 className="font-bold">Успешно</h5>
                <p className="mt-1 text-slate-300 text-xs">{success}</p>
              </div>
              <button
                onClick={() => setSuccess(null)}
                className="text-slate-500 hover:text-slate-300 font-bold text-xs shrink-0 select-none ml-1"
              >
                ✕
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
