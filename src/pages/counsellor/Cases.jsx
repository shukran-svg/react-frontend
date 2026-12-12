import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { getCsrfToken } from '../../utils/csrf';

export default function CounsellorCases() {
    const [cases, setCases] = useState([]);
    const [pendingCases, setPendingCases] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [saving, setSaving] = useState(false);
    const [caseFormOpen, setCaseFormOpen] = useState(false);
    const [editingReference, setEditingReference] = useState('');
    const [caseForm, setCaseForm] = useState({
        category: 'ACADEMIC',
        description: ''
    });
    const [rejectingReference, setRejectingReference] = useState('');
    const [rejectionReason, setRejectionReason] = useState('');

    const [appointment, setAppointment] = useState({
        caseReference: '',
        date: '',
        time: ''
    });

    const loadCases = async () => {
        setLoading(true);
        setError('');

        try {
            const [pendingResult, assignedResult] = await Promise.allSettled([
                api.get('/counselling/counsellor/pending/'),
                api.get('/counselling/counsellor/dashboard/')
            ]);

            if (pendingResult.status === 'fulfilled') {
                const pendingData = pendingResult.value.data;
                const pending = Array.isArray(pendingData.cases)
                    ? pendingData.cases
                    : Array.isArray(pendingData.requests)
                        ? pendingData.requests
                        : Array.isArray(pendingData.pending_cases)
                            ? pendingData.pending_cases
                            : [];
                setPendingCases(pending);
            }

            if (assignedResult.status === 'fulfilled') {
                setCases((assignedResult.value.data.cases || []).filter(
                    (item) => item.status !== 'PENDING'
                ));
            }

            const failedResult = assignedResult.status === 'rejected'
                ? assignedResult
                : pendingResult.status === 'rejected'
                    ? pendingResult
                    : null;

            if (failedResult) {
                const err = failedResult.reason;
                if (err.response?.status === 403) {
                    setError(err.response.data?.error || 'Your session may have expired or is not authorised for the counsellor portal.');
                } else if (err.response?.status === 500) {
                    setError('The counselling service returned a server error. Please try again or contact support.');
                } else {
                    setError(err.response?.data?.error || 'Unable to load assigned cases. Please try again.');
                }
            }
        } catch (err) {
            setError(
                err.response?.data?.error ||
                'Unable to load assigned cases. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadCases();
    }, []);

    const approveCase = async (caseReference) => {
        setSaving(true);
        setError('');
        setSuccess('');

        try {
            await api.post(
                `/counselling/counsellor/case/${encodeURIComponent(caseReference)}/approve/`
            );

            setSuccess('Counselling case approved and assigned.');
            await loadCases();
        } catch (err) {
            setError(
                err.response?.data?.error ||
                'Unable to approve this counselling case.'
            );
        } finally {
            setSaving(false);
        }
    };

    const resetCaseForm = () => {
        setCaseFormOpen(false);
        setEditingReference('');
        setCaseForm({ category: 'ACADEMIC', description: '' });
    };

    const openEditForm = (item) => {
        setError('');
        setSuccess('');
        setEditingReference(item.case_reference);
        setCaseForm({
            category: item.category || 'OTHER',
            description: item.description || ''
        });
        setCaseFormOpen(true);
    };

    const saveCase = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError('');
        setSuccess('');

        try {
            const form = new URLSearchParams();
            form.append('category', caseForm.category);
            form.append('description', caseForm.description.trim());
            form.append('csrfmiddlewaretoken', getCsrfToken() || '');

            await api.post(
                `/counselling/counsellor/case/${encodeURIComponent(editingReference)}/edit/`,
                form,
                { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
            );
            setSuccess('Counselling case updated.');

            resetCaseForm();
            await loadCases();
        } catch (err) {
            setError(
                err.response?.data?.error ||
                'Unable to update the counselling case.'
            );
        } finally {
            setSaving(false);
        }
    };

    const deleteCase = async (item) => {
        if (!window.confirm(`Delete counselling case ${item.case_reference}? This cannot be undone.`)) {
            return;
        }

        setSaving(true);
        setError('');
        setSuccess('');

        try {
            await api.delete(
                `/counselling/counsellor/case/${encodeURIComponent(item.case_reference)}/delete/`
            );
            setSuccess('Counselling case deleted.');
            await loadCases();
        } catch (err) {
            setError(err.response?.data?.error || 'Unable to delete the counselling case.');
        } finally {
            setSaving(false);
        }
    };

    const submitRejection = async (e, caseReference) => {
        e.preventDefault();
        if (rejectionReason.trim().length < 8) {
            setError('Please provide a rejection reason of at least 8 characters.');
            return;
        }

        setSaving(true);
        setError('');
        setSuccess('');

        try {
            const form = new URLSearchParams();
            form.append('reason', rejectionReason.trim());
            form.append('csrfmiddlewaretoken', getCsrfToken() || '');
            await api.post(
                `/counselling/counsellor/case/${encodeURIComponent(caseReference)}/reject/`,
                form,
                { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
            );
            setSuccess('Counselling case rejected.');
            setRejectingReference('');
            setRejectionReason('');
            await loadCases();
        } catch (err) {
            setError(err.response?.data?.error || 'Unable to reject this counselling case.');
        } finally {
            setSaving(false);
        }
    };

    const openAppointmentForm = (caseReference) => {
        setError('');
        setSuccess('');

        setAppointment({
            caseReference,
            date: '',
            time: ''
        });
    };

    const scheduleAppointment = async (e) => {
        e.preventDefault();

        if (!appointment.date || !appointment.time) {
            setError('Please select both an appointment date and time.');
            return;
        }

        setSaving(true);
        setError('');
        setSuccess('');

        try {
            const form = new URLSearchParams();

            form.append('appointment_date', appointment.date);
            form.append('appointment_time', appointment.time);
            form.append('csrfmiddlewaretoken', getCsrfToken() || '');

            await api.post(
                `/counselling/counsellor/case/${encodeURIComponent(appointment.caseReference)}/schedule/`,
                form,
                {
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded'
                    }
                }
            );

            await api.post(
                `/counselling/counsellor/case/${encodeURIComponent(appointment.caseReference)}/status/`,
                 new URLSearchParams({ status: 'SCHEDULED', csrfmiddlewaretoken: getCsrfToken() || '' }),
                { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
            );

            setSuccess('Appointment scheduled successfully.');
            setAppointment({
                caseReference: '',
                date: '',
                time: ''
            });

            await loadCases();

        } catch (err) {
            setError(
                err.response?.data?.error ||
                'Unable to schedule the appointment.'
            );
        } finally {
            setSaving(false);
        }
    };

    const completeCase = async (caseReference) => {
        setSaving(true);
        setError('');
        setSuccess('');

        try {
            await api.post(
                `/counselling/counsellor/case/${encodeURIComponent(caseReference)}/complete/`
            );
            setSuccess('Counselling case marked as completed.');
            await loadCases();
        } catch (err) {
            setError(err.response?.data?.error || 'Unable to complete this counselling case.');
        } finally {
            setSaving(false);
        }
    };

    const getStatusClass = (status) => {
        return `case-status ${status?.toLowerCase()}`;
    };

    if (loading) {
        return (
            <div className="dashboard-loading">
                <p>Loading assigned student cases...</p>
            </div>
        );
    }

    return (
        <div className="student-dashboard">

            {/* PAGE HEADING */}
            <div className="dashboard-heading">
                <div>
                    <span className="dashboard-eyebrow">
                        SEMASPACE_COUNSELLING WORKSPACE
                    </span>

                    <h2>Assigned Student Cases</h2>

                    <p>
                        Review student support requests and coordinate
                        counselling appointments.
                    </p>
                </div>

                <div className="dashboard-status">
                    <span className="status-dot"></span>
                    CASE MANAGEMENT
                </div>
            </div>

            {/* FEEDBACK */}
            {error && (
                <div className="alert alert-danger">
                    {error}
                </div>
            )}

            {success && (
                <div className="alert alert-success">
                    {success}
                </div>
            )}

            {/* SUMMARY */}
            <div className="dashboard-section-heading">
                <div>
                    <span className="section-label">CASE OVERVIEW</span>
                    <h4>Your counselling workload</h4>
                </div>

                <button
                    type="button"
                    className="btn btn-sm btn-outline-primary"
                    onClick={loadCases}
                    disabled={loading}
                >
                    ↻ Refresh
                </button>
            </div>

            <div className="row g-3 dashboard-stats mb-4">

                <div className="col-md-4">
                    <div className="dashboard-stat-card">
                        <div className="stat-icon blue-icon">♡</div>
                        <span>Pending requests</span>
                        <h2>{pendingCases.length}</h2>
                        <small>Awaiting review</small>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="dashboard-stat-card">
                        <div className="stat-icon cyan-icon">◷</div>
                        <span>Scheduled</span>
                        <h2>
                            {cases.filter(c => c.status === 'SCHEDULED').length}
                        </h2>
                        <small>Appointments arranged</small>
                    </div>
                </div>

                <div className="col-md-4">
                    <div className="dashboard-stat-card">
                        <div className="stat-icon green-icon">✓</div>
                        <span>Completed</span>
                        <h2>
                            {cases.filter(c => c.status === 'COMPLETED').length}
                        </h2>
                        <small>Completed support cases</small>
                    </div>
                </div>

            </div>

            {caseFormOpen && (
                <div className="dashboard-panel mb-4">
                    <div className="panel-heading">
                        <div>
                            <span className="section-label">CASE RECORD</span>
                            <h5>Edit counselling case</h5>
                        </div>
                    </div>

                    <form onSubmit={saveCase} className="case-editor-form">
                        <div className="mb-3">
                            <label className="form-label" htmlFor="case-category">Category</label>
                            <select
                                id="case-category"
                                className="form-select"
                                value={caseForm.category}
                                onChange={(e) => setCaseForm({ ...caseForm, category: e.target.value })}
                                required
                            >
                                <option value="ACADEMIC">Academic</option>
                                <option value="PERSONAL">Personal</option>
                                <option value="EMOTIONAL">Emotional wellbeing</option>
                                <option value="RELATIONSHIPS">Relationships</option>
                                <option value="OTHER">Other</option>
                            </select>
                        </div>

                        <div className="mb-3">
                            <label className="form-label" htmlFor="case-description">Request details</label>
                            <textarea
                                id="case-description"
                                className="form-control"
                                rows="4"
                                value={caseForm.description}
                                onChange={(e) => setCaseForm({ ...caseForm, description: e.target.value })}
                                required
                            />
                        </div>

                        <div className="case-actions">
                            <button type="submit" className="btn btn-primary" disabled={saving}>
                                {saving ? 'Saving...' : 'Save changes'}
                            </button>
                            <button type="button" className="btn btn-outline-secondary" onClick={resetCaseForm} disabled={saving}>
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* APPOINTMENT FORM */}
            {appointment.caseReference && (
                <div className="dashboard-panel mb-4">

                    <div className="panel-heading">
                        <div>
                            <span className="section-label">
                                APPOINTMENT MANAGEMENT
                            </span>
                            <h5>Schedule Counselling Appointment</h5>
                        </div>
                    </div>

                    <p>
                        Case reference: <strong>{appointment.caseReference}</strong>
                    </p>

                    <form onSubmit={scheduleAppointment}>

                        <div className="row g-3">

                            <div className="col-md-5">
                                <label className="form-label">
                                    Appointment Date
                                </label>

                                <input
                                    type="date"
                                    className="form-control"
                                    min={new Date().toISOString().split('T')[0]}
                                    value={appointment.date}
                                    onChange={(e) =>
                                        setAppointment({
                                            ...appointment,
                                            date: e.target.value
                                        })
                                    }
                                    required
                                />
                            </div>

                            <div className="col-md-5">
                                <label className="form-label">
                                    Appointment Time
                                </label>

                                <input
                                    type="time"
                                    className="form-control"
                                    value={appointment.time}
                                    onChange={(e) =>
                                        setAppointment({
                                            ...appointment,
                                            time: e.target.value
                                        })
                                    }
                                    required
                                />
                            </div>

                            <div className="col-md-2 d-flex align-items-end">
                                <button
                                    type="submit"
                                    className="btn btn-primary w-100"
                                    disabled={saving}
                                >
                                    {saving ? 'Saving...' : 'Confirm'}
                                </button>
                            </div>

                        </div>

                        <button
                            type="button"
                            className="btn btn-sm btn-link mt-2"
                            onClick={() => setAppointment({
                                caseReference: '',
                                date: '',
                                time: ''
                            })}
                        >
                            Cancel
                        </button>

                    </form>
                </div>
            )}

            {/* PENDING REQUESTS */}
            <div className="dashboard-panel mb-4">
                <div className="panel-heading">
                    <div>
                        <span className="section-label">REQUEST REVIEW</span>
                        <h5>Pending student requests</h5>
                    </div>
                    <span className="panel-symbol">♡</span>
                </div>

                {pendingCases.length > 0 ? (
                    <div className="resource-list">
                        {pendingCases.map((item) => (
                            <div className="resource-item counsellor-case-item" key={item.case_reference}>
                                <div className="resource-icon">♡</div>
                                <div className="resource-information">
                                    <h6>{item.category?.replaceAll('_', ' ')}</h6>
                                    <strong>Student: {item.student_name || item.student_username || item.student_id || 'Student'}</strong>
                                    <span>Reference: {item.case_reference}</span>
                                    <span className={getStatusClass(item.status)}>{item.status}</span>
                                    <p className="case-description">{item.description}</p>
                                    <div className="case-actions">
                                        <button
                                            type="button"
                                            className="btn btn-sm btn-success"
                                            onClick={() => approveCase(item.case_reference)}
                                            disabled={saving}
                                        >
                                            Approve and assign
                                        </button>
                                        <button
                                            type="button"
                                            className="btn btn-sm btn-outline-danger"
                                            onClick={() => {
                                                setError('');
                                                setRejectingReference(item.case_reference);
                                                setRejectionReason('');
                                            }}
                                            disabled={saving}
                                        >
                                            Reject
                                        </button>
                                    </div>

                                    {rejectingReference === item.case_reference && (
                                        <form
                                            className="case-rejection-form"
                                            onSubmit={(e) => submitRejection(e, item.case_reference)}
                                        >
                                            <label className="form-label" htmlFor={`rejection-${item.case_reference}`}>
                                                Reason for rejection
                                            </label>
                                            <textarea
                                                id={`rejection-${item.case_reference}`}
                                                className="form-control"
                                                rows="3"
                                                value={rejectionReason}
                                                onChange={(e) => setRejectionReason(e.target.value)}
                                                required
                                            />
                                            <div className="case-actions">
                                                <button type="submit" className="btn btn-danger" disabled={saving}>
                                                    {saving ? 'Saving...' : 'Confirm rejection'}
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-secondary"
                                                    onClick={() => setRejectingReference('')}
                                                    disabled={saving}
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        </form>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="empty-state">
                        <span>♡</span>
                        <h6>No pending requests.</h6>
                        <p>New student counselling requests awaiting review will appear here.</p>
                    </div>
                )}
            </div>

            {/* ASSIGNED CASES */}
            <div className="dashboard-panel">
                <div className="panel-heading">
                    <div>
                        <span className="section-label">STUDENT SUPPORT</span>
                        <h5>Assigned case records</h5>
                    </div>
                    <span className="panel-symbol">♡</span>
                </div>

                {cases.length > 0 ? (
                    <div className="resource-list">
                        {cases.map((item) => {
                            const activeAssigned = ['ASSIGNED', 'APPROVED', 'SCHEDULED'].includes(item.status);
                            const canSchedule = ['ASSIGNED', 'APPROVED'].includes(item.status);

                            return (
                                <div className="resource-item counsellor-case-item" key={item.case_reference}>
                                    <div className="resource-icon">♡</div>
                                    <div className="resource-information">
                                        <h6>{item.category?.replaceAll('_', ' ')}</h6>
                                        <strong>Student: {item.student_name || item.student_username || item.student_id || 'Student'}</strong>
                                        <span>Reference: {item.case_reference}</span>
                                        <span className={getStatusClass(item.status)}>{item.status}</span>
                                        <p className="case-description">{item.description}</p>

                                        {item.appointment_date && (
                                            <span>
                                                Appointment: {item.appointment_date}
                                                {item.appointment_time ? ` at ${item.appointment_time}` : ''}
                                            </span>
                                        )}

                                        <div className="case-actions">
                                            {canSchedule && (
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-primary"
                                                    onClick={() => openAppointmentForm(item.case_reference)}
                                                    disabled={saving}
                                                >
                                                    ◷ Schedule appointment
                                                </button>
                                            )}

                                            {activeAssigned && (
                                                <>
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-primary"
                                                        onClick={() => openEditForm(item)}
                                                        disabled={saving}
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="btn btn-sm btn-outline-danger"
                                                        onClick={() => deleteCase(item)}
                                                        disabled={saving}
                                                    >
                                                        Delete case
                                                    </button>
                                                </>
                                            )}

                                            {item.status === 'SCHEDULED' && (
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-success"
                                                    onClick={() => completeCase(item.case_reference)}
                                                    disabled={saving}
                                                >
                                                    ✓ Mark completed
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="empty-state">
                        <span>♡</span>
                        <h6>No assigned cases yet.</h6>
                        <p>Requests you approve and assign to yourself will appear here.</p>
                    </div>
                )}
            </div>

            {/* PRIVACY REMINDER */}
            <div className="dashboard-panel mt-4">
                <div className="wellness-insight">
                    <div className="insight-icon">🔒</div>

                    <div>
                        <h5>Protect Student Privacy</h5>
                        <p>
                            Handle counselling information responsibly.
                            Students' private journal entries remain private
                            and are not automatically shared with counsellors.
                        </p>
                    </div>
                </div>
            </div>

        </div>
    );
}