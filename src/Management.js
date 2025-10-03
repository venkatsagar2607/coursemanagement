import React, { useState, useEffect, useMemo } from 'react';
import { BookOpen, User, Users, CheckCircle, Clock, XCircle, BarChart2, Plus, Edit, Trash2, LogOut } from 'lucide-react';

// --- MOCK DATA ---
const MOCK_USERS = [
    { id: '1', name: 'Venkatasagar (Student)', role: 'student' },
    { id: '2', name: 'Dr. Arjun (Instructor)', role: 'instructor' },
    { id: '3', name: 'Govind (Admin)', role: 'admin' },
    { id: '4', name: 'sagar(student)', role: 'student' }
];

const initialCourses = [
    {
        id: 101,
        title: 'Advanced React Hooks',
        instructorId: '2',
        instructorName: 'Dr. Bob Smith',
        description: 'Master custom hooks, context, and performance optimization for scalable applications.',
        status: 'approved',
        enrollments: ['1'],
        progress: { '1': 60 },
    },
    {
        id: 102,
        title: 'Introduction to Python',
        instructorId: '4', // Mock another instructor
        instructorName: 'Instructor Jane Doe',
        description: 'A beginner-friendly course covering Python fundamentals and basic data structures.',
        status: 'pending',
        enrollments: [],
        progress: {},
    },
    {
        id: 103,
        title: 'Cloud Security Fundamentals',
        instructorId: '2',
        instructorName: 'Dr. Bob Smith',
        description: 'Learn best practices for securing cloud environments (AWS, Azure, GCP).',
        status: 'approved',
        enrollments: [],
        progress: {},
    },
    {
        id: 104,
        title: 'Creative Writing Workshop',
        instructorId: '4',
        instructorName: 'Instructor Jane Doe',
        description: 'Unlock your narrative potential and develop compelling characters and plots.',
        status: 'rejected',
        enrollments: [],
        progress: {},
    },
];

// --- UTILITY COMPONENTS ---

const Button = ({ children, onClick, variant = 'primary', className = '', disabled = false, icon: Icon = null }) => {
    let variantClass = '';

    switch (variant) {
        case 'primary':
            variantClass = 'btn-primary';
            break;
        case 'secondary':
            variantClass = 'btn-secondary';
            break;
        case 'danger':
            variantClass = 'btn-danger';
            break;
        case 'success':
            variantClass = 'btn-success';
            break;
        default:
            variantClass = 'btn-primary';
    }

    return (
        <button
            onClick={onClick}
            className={`btn ${variantClass} ${className}`}
            disabled={disabled}
        >
            {Icon && <Icon className="btn-icon" />}
            <span>{children}</span>
        </button>
    );
};

const Card = ({ children, className = '' }) => (
    <div className={`card ${className}`}>
        {children}
    </div>
);

// --- MAIN COMPONENTS ---

const Header = ({ currentUser, onLogout, onViewChange }) => {
    const navItems = useMemo(() => {
        if (!currentUser) return [];
        switch (currentUser.role) {
            case 'student':
                return [
                    { name: 'Browse Courses', view: 'dashboard' },
                    { name: 'My Progress', view: 'studentProgress' },
                ];
            case 'instructor':
                return [
                    { name: 'Dashboard', view: 'dashboard' },
                    { name: 'Manage Courses', view: 'instructorCourses' },
                    { name: 'Create Course', view: 'courseForm' },
                ];
            case 'admin':
                return [
                    { name: 'Dashboard', view: 'dashboard' },
                    { name: 'Course Approvals', view: 'adminApprovals' },
                    { name: 'Analytics', view: 'adminAnalytics' },
                ];
            default:
                return [];
        }
    }, [currentUser]);

    return (
        <header className="header">
            <div className="container header-content">
                <h1 className="logo">
                    <BookOpen className="logo-icon" />
                    <span>Course Management</span>
                </h1>
                {currentUser ? (
                    <nav className="header-nav">
                        {navItems.map(item => (
                            <button
                                key={item.view}
                                onClick={() => onViewChange(item.view)}
                                className="nav-button"
                            >
                                {item.name}
                            </button>
                        ))}
                        <div className="user-info">
                            <User className="user-icon" />
                            <span className="user-name">{currentUser.name.split('(')[0].trim()}</span>
                            <Button onClick={onLogout} variant="secondary" className="btn-logout" icon={LogOut}>
                                <span className="sr-only">Logout</span>
                                <span className="not-sr-only">Logout</span>
                            </Button>
                        </div>
                    </nav>
                ) : (
                    <div className="text-lg font-medium">Please Log In</div>
                )}
            </div>
        </header>
    );
};

const LoginScreen = ({ onLogin }) => {
    const [selectedRole, setSelectedRole] = useState(MOCK_USERS[0].role);

    const handleLogin = (e) => {
        e.preventDefault();
        const user = MOCK_USERS.find(u => u.role === selectedRole);
        if (user) {
            onLogin(user);
        }
    };

    return (
        <div className="login-container">
            <Card className="login-card">
                <h2 className="login-title">Welcome to CMS</h2>
                <p className="login-subtitle">Select your role to continue.</p>
                <form onSubmit={handleLogin} className="login-form">
                    <div className="role-selector">
                        {['student', 'instructor', 'admin'].map(role => (
                            <label
                                key={role}
                                className={`role-label ${selectedRole === role ? 'role-label-active' : 'role-label-inactive'}`}
                            >
                                <input
                                    type="radio"
                                    name="role"
                                    value={role}
                                    checked={selectedRole === role}
                                    onChange={() => setSelectedRole(role)}
                                    className="role-input"
                                />
                                <span className="role-name">
                                    {role}
                                </span>
                                {/* <span className="role-detail">
                                    ({MOCK_USERS.find(u => u.role === role)?.name.split('(')[0].trim()})
                                </span> */}
                            </label>
                        ))}
                    </div>
                    <Button type="submit" className="btn-login">
                        Log In as {selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)}
                    </Button>
                </form>
            </Card>
        </div>
    );
};

const CourseCard = ({ course, currentUser, onAction }) => {
    const isEnrolled = course.enrollments.includes(currentUser.id);
    const progress = course.progress[currentUser.id] || 0;
    const isOwner = course.instructorId === currentUser.id;

    const renderStudentActions = () => {
        if (course.status !== 'approved') return null;
        if (isEnrolled) {
            return (
                <div className="student-actions">
                    <div className="progress-text">Progress: {progress}%</div>
                    <div className="progress-bar-container">
                        <div
                            className="progress-bar-fill progress-bar-green"
                            style={{ width: `${progress}%` }}
                        ></div>
                    </div>
                    <Button variant="secondary" onClick={() => onAction('view', course.id)}>
                        Continue Course
                    </Button>
                </div>
            );
        }
        return (
            <Button onClick={() => onAction('enroll', course.id)} className="mt-4" icon={Users}>
                Enroll Now
            </Button>
        );
    };

    const renderInstructorActions = () => {
        if (!isOwner) return null;
        return (
            <div className="instructor-actions">
                <Button variant="secondary" onClick={() => onAction('edit', course.id)} icon={Edit}>
                    Edit
                </Button>
                {/* When instructor clicks delete, it triggers the modal */}
                <Button variant="danger" onClick={() => onAction('delete', course.id)} icon={Trash2}>
                    Delete
                </Button>
            </div>
        );
    };

    const statusBadge = (status) => {
        let statusClass = '';
        let Icon = null;
        switch (status) {
            case 'approved':
                statusClass = 'status-approved';
                Icon = CheckCircle;
                break;
            case 'pending':
                statusClass = 'status-pending';
                Icon = Clock;
                break;
            case 'rejected':
                statusClass = 'status-rejected';
                Icon = XCircle;
                break;
            default:
                statusClass = 'status-default';
        }
        return (
            <div className={`status-badge ${statusClass}`}>
                <Icon className="status-icon" />
                {status.toUpperCase()}
            </div>
        );
    };

    return (
        <Card className="course-card">
            <div className="card-header">
                <h3 className="course-title">{course.title}</h3>
                {statusBadge(course.status)}
            </div>
            <p className="course-description">{course.description}</p>
            <div className="course-details">
                <p>Instructor: <span className="font-normal">{course.instructorName}</span></p>
                <p>Enrolled: <span className="font-normal">{course.enrollments.length} students</span></p>
            </div>

            {currentUser.role === 'student' && renderStudentActions()}
            {currentUser.role === 'instructor' && renderInstructorActions()}
        </Card>
    );
};

const CourseForm = ({ courseToEdit, currentUser, onSave, onCancel }) => {
    const [title, setTitle] = useState(courseToEdit?.title || '');
    const [description, setDescription] = useState(courseToEdit?.description || '');
    const isEditing = !!courseToEdit;

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!title || !description) return;

        const newCourse = {
            id: isEditing ? courseToEdit.id : Date.now(),
            title,
            description,
            instructorId: currentUser.id,
            instructorName: currentUser.name.split('(')[0].trim(),
            status: 'pending', // Always set to pending upon creation/update
            enrollments: courseToEdit?.enrollments || [],
            progress: courseToEdit?.progress || {},
        };
        onSave(newCourse, isEditing);
    };

    return (
        <div className="form-container">
            <Card>
                <h2 className="form-header">
                    {isEditing ? 'Edit Course' : 'Create New Course'}
                </h2>
                <form onSubmit={handleSubmit} className="form-layout">
                    <div className="form-group">
                        <label htmlFor="title" className="form-label">
                            Course Title
                        </label>
                        <input
                            type="text"
                            id="title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                            className="form-input"
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="description" className="form-label">
                            Description
                        </label>
                        <textarea
                            id="description"
                            rows="4"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            required
                            className="form-textarea"
                        ></textarea>
                    </div>
                    <p className="form-note">
                        *Note: Courses are set to "Pending" after creation/update and require Admin approval.
                    </p>
                    <div className="form-actions">
                        <Button type="button" variant="secondary" onClick={onCancel}>
                            Cancel
                        </Button>
                        <Button type="submit" variant="primary">
                            {isEditing ? 'Update Course' : 'Submit for Review'}
                        </Button>
                    </div>
                </form>
            </Card>
        </div>
    );
};


const AdminApprovals = ({ courses, onCourseAction }) => {
    const pendingCourses = courses.filter(c => c.status === 'pending');

    return (
        <div className="container p-4">
            <h2 className="approval-queue-header">Course Approval Queue ({pendingCourses.length})</h2>
            {pendingCourses.length === 0 ? (
                <Card className="approval-clear-card">
                    <CheckCircle className="approval-icon icon-green" />
                    <p className="text-xl text-gray-600">All courses have been reviewed. Queue is clear!</p>
                </Card>
            ) : (
                <div className="approval-list">
                    {pendingCourses.map(course => (
                        <Card key={course.id} className="approval-item">
                            <div className="item-details">
                                <h3 className="item-title">{course.title}</h3>
                                <p className="item-instructor">By: {course.instructorName}</p>
                                <p className="item-description">{course.description.substring(0, 100)}...</p>
                            </div>
                            <div className="approval-actions">
                                <Button
                                    variant="success"
                                    onClick={() => onCourseAction(course.id, 'approve')}
                                    icon={CheckCircle}
                                >
                                    Approve
                                </Button>
                                <Button
                                    variant="danger"
                                    onClick={() => onCourseAction(course.id, 'reject')}
                                    icon={XCircle}
                                >
                                    Reject
                                </Button>
                            </div>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
};

const AdminAnalytics = ({ courses }) => {
    const totalCourses = courses.length;
    const approvedCourses = courses.filter(c => c.status === 'approved').length;
    const pendingCourses = courses.filter(c => c.status === 'pending').length;
    const totalEnrollments = courses.reduce((sum, course) => sum + course.enrollments.length, 0);

    const metrics = [
        { name: 'Total Courses', value: totalCourses, icon: BookOpen, colorClass: 'icon-indigo-text', bgClass: 'bg-indigo' },
        { name: 'Approved Courses', value: approvedCourses, icon: CheckCircle, colorClass: 'icon-green-text', bgClass: 'bg-green' },
        { name: 'Pending Approvals', value: pendingCourses, icon: Clock, colorClass: 'icon-yellow-text', bgClass: 'bg-yellow' },
        { name: 'Total Enrollments', value: totalEnrollments, icon: Users, colorClass: 'icon-pink-text', bgClass: 'bg-pink' },
    ];

    return (
        <div className="container p-4">
            <h2 className="analytics-header">
                <BarChart2 className="header-icon" />
                System Analytics Report
            </h2>

            <div className="metric-grid">
                {metrics.map((metric) => (
                    <Card key={metric.name}>
                        <div className={`icon-wrapper ${metric.bgClass}`}>
                            <metric.icon className={`icon-large ${metric.colorClass}`} />
                        </div>
                        <p className="label">{metric.name}</p>
                        <p className="value">{metric.value}</p>
                    </Card>
                ))}
            </div>

            <h3 className="section-header mt-10">Top Enrolled Courses</h3>
            <div className="top-courses-list">
                {courses
                    .filter(c => c.status === 'approved')
                    .sort((a, b) => b.enrollments.length - a.enrollments.length)
                    .slice(0, 5)
                    .map((course, index) => (
                        <div key={course.id} className="top-course-item">
                            <span className="font-semibold text-lg">{index + 1}. {course.title}</span>
                            <span className="enrollment-count">{course.enrollments.length} Enrollments</span>
                        </div>
                    ))}
            </div>
        </div>
    );
};

const Dashboard = ({ currentUser, courses, onCourseAction, onViewChange, courseToEdit, onSaveCourse, onCancelEdit }) => {
    const role = currentUser.role;

    // --- Student View Content ---
    if (role === 'student') {
        const approvedCourses = courses.filter(c => c.status === 'approved');
        const myCourses = approvedCourses.filter(c => c.enrollments.includes(currentUser.id));
        const availableCourses = approvedCourses.filter(c => !c.enrollments.includes(currentUser.id));

        return (
            <div className="dashboard-container">
                <h2 className="dashboard-header-title">Student Dashboard</h2>

                <section className="dashboard-section">
                    <h3 className="section-header">
                        <User className="header-icon-small" />
                        My Enrolled Courses ({myCourses.length})
                    </h3>
                    {myCourses.length === 0 ? (
                        <Card><p className="text-gray-500">You are not currently enrolled in any courses.</p></Card>
                    ) : (
                        <div className="course-grid">
                            {myCourses.map(course => (
                                <CourseCard key={course.id} course={course} currentUser={currentUser} onAction={onCourseAction} />
                            ))}
                        </div>
                    )}
                </section>

                <section>
                    <h3 className="section-header">
                        <BookOpen className="header-icon-small" />
                        Available Courses ({availableCourses.length})
                    </h3>
                    <div className="course-grid">
                        {availableCourses.map(course => (
                            <CourseCard key={course.id} course={course} currentUser={currentUser} onAction={onCourseAction} />
                        ))}
                    </div>
                </section>
            </div>
        );
    }

    // --- Instructor View Content ---
    if (role === 'instructor') {
        if (courseToEdit) {
            return <CourseForm courseToEdit={courseToEdit} currentUser={currentUser} onSave={onSaveCourse} onCancel={onCancelEdit} />;
        }

        const myCourses = courses.filter(c => c.instructorId === currentUser.id);
        const approved = myCourses.filter(c => c.status === 'approved');
        const pending = myCourses.filter(c => c.status === 'pending');
        const rejected = myCourses.filter(c => c.status === 'rejected');

        return (
            <div className="dashboard-container">
                <h2 className="dashboard-header-title">Instructor Dashboard</h2>
                <Button onClick={() => onViewChange('courseForm')} icon={Plus} className="mb-6">
                    Create New Course
                </Button>

                <div className="space-y-8">
                    <section className="dashboard-section">
                        <h3 className="section-header icon-green-text">
                            <CheckCircle className="header-icon-small" />
                            Active Courses ({approved.length})
                        </h3>
                        <div className="course-grid">
                            {approved.map(course => (
                                <CourseCard key={course.id} course={course} currentUser={currentUser} onAction={onCourseAction} />
                            ))}
                        </div>
                    </section>

                    <section className="dashboard-section">
                        <h3 className="section-header icon-yellow-text">
                            <Clock className="header-icon-small" />
                            Courses Under Review ({pending.length})
                        </h3>
                        <div className="course-grid">
                            {pending.map(course => (
                                <CourseCard key={course.id} course={course} currentUser={currentUser} onAction={onCourseAction} />
                            ))}
                        </div>
                    </section>

                    <section className="dashboard-section">
                        <h3 className="section-header icon-red-text">
                            <XCircle className="header-icon-small" />
                            Rejected Courses ({rejected.length})
                        </h3>
                        <div className="course-grid">
                            {rejected.map(course => (
                                <CourseCard key={course.id} course={course} currentUser={currentUser} onAction={onCourseAction} />
                            ))}
                        </div>
                    </section>
                </div>
            </div>
        );
    }

    // --- Admin View Content ---
    if (role === 'admin') {
        return (
            <div className="dashboard-container">
                <h2 className="dashboard-header-title">Admin Dashboard</h2>

                <div className="admin-grid-stats">
                    <Card className="stat-card stat-indigo" onClick={() => onViewChange('adminApprovals')}>
                        <Clock className="icon-large-center icon-indigo-text" />
                        <p className="stat-title">{courses.filter(c => c.status === 'pending').length} Pending Approvals</p>
                        <p className="stat-subtitle">Review courses for quality and content.</p>
                    </Card>
                    <Card className="stat-card stat-green" onClick={() => onViewChange('adminAnalytics')}>
                        <BarChart2 className="icon-large-center icon-green-text" />
                        <p className="stat-title">View System Analytics</p>
                        <p className="stat-subtitle">Check total enrollments and course statistics.</p>
                    </Card>
                    <Card className="stat-card stat-gray">
                        <BookOpen className="icon-large-center icon-gray-text" />
                        <p className="stat-title">{courses.filter(c => c.status === 'approved').length} Active Courses</p>
                        <p className="stat-subtitle">Total courses available to students.</p>
                    </Card>
                </div>

                <div className="mt-8">
                    <h3 className="section-header">Latest Approved Courses</h3>
                    <div className="latest-courses-list">
                        {courses
                            .filter(c => c.status === 'approved')
                            .slice(0, 3)
                            .map(course => (
                                <div key={course.id} className="latest-course-item">
                                    <span className="font-medium">{course.title}</span>
                                    <span className="course-by-text">By {course.instructorName}</span>
                                </div>
                            ))}
                    </div>
                </div>

            </div>
        );
    }
};

const StudentProgressView = ({ currentUser, courses, onAction }) => {
    const myEnrolledCourses = courses.filter(
        c => c.enrollments.includes(currentUser.id) && c.status === 'approved'
    );

    const totalProgress = myEnrolledCourses.reduce((sum, c) => sum + (c.progress[currentUser.id] || 0), 0);
    const averageProgress = myEnrolledCourses.length > 0 ? Math.round(totalProgress / myEnrolledCourses.length) : 0;

    return (
        <div className="container p-4">
            <h2 className="progress-header">
                <BarChart2 className="header-icon" />
                My Learning Progress
            </h2>

            <Card className="summary-card">
                <div className="summary-stats">
                    <div>
                        <p className="stat-label">Average Course Completion</p>
                        <p className="stat-value">{averageProgress}%</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <p className="stat-label">Total Enrolled</p>
                        <p className="stat-value">{myEnrolledCourses.length}</p>
                    </div>
                </div>
            </Card>

            <h3 className="section-header">Detailed Course Breakdown</h3>
            {myEnrolledCourses.length === 0 ? (
                <Card><p className="text-gray-500">Enroll in courses from the dashboard to track your progress here!</p></Card>
            ) : (
                <div className="progress-detail-list">
                    {myEnrolledCourses.map(course => {
                        const progress = course.progress[currentUser.id] || 0;
                        return (
                            <Card key={course.id} className="detail-item">
                                <div className="detail-info">
                                    <h4 className="detail-title">{course.title}</h4>
                                    <p className="detail-instructor">Instructor: {course.instructorName}</p>
                                </div>
                                <div className="detail-item-progress-wrapper">
                                    <div className="detail-item-progress-bar">
                                        <div
                                            className="detail-item-progress-fill"
                                            style={{ width: `${progress}%` }}
                                        ></div>
                                    </div>
                                </div>
                                <span className="detail-item-percent">{progress}%</span>
                                <Button
                                    className="ml-4"
                                    variant="secondary"
                                    onClick={() => onAction('complete', course.id)}
                                    disabled={progress === 100}
                                >
                                    {progress === 100 ? 'Completed' : 'Mark as Complete'}
                                </Button>
                            </Card>
                        );
                    })}
                </div>
            )}
        </div>
    );
};


// --- MAIN APP COMPONENT ---

export default function App() {
    const [currentUser, setCurrentUser] = useState(null);
    const [courses, setCourses] = useState(initialCourses);
    const [view, setView] = useState('dashboard'); // dashboard, courseForm, adminApprovals, adminAnalytics, studentProgress
    const [courseToEdit, setCourseToEdit] = useState(null);
    const [deletingCourseId, setDeletingCourseId] = useState(null); // State for the modal

    // Persist and load state (simple localStorage mock)
    useEffect(() => {
        const storedUser = localStorage.getItem('cms_user');
        const storedCourses = localStorage.getItem('cms_courses');
        if (storedUser) {
            setCurrentUser(JSON.parse(storedUser));
            setView('dashboard');
        }
        if (storedCourses) {
            setCourses(JSON.parse(storedCourses));
        }
    }, []);

    useEffect(() => {
        localStorage.setItem('cms_courses', JSON.stringify(courses));
        if (currentUser) {
            localStorage.setItem('cms_user', JSON.stringify(currentUser));
        } else {
            localStorage.removeItem('cms_user');
        }
    }, [courses, currentUser]);


    const handleLogin = (user) => {
        setCurrentUser(user);
        setView('dashboard');
    };

    const handleLogout = () => {
        setCurrentUser(null);
        setView('login');
        setCourseToEdit(null);
    };

    // Updated handleCourseAction to manage the deletion modal state and logic
    const handleCourseAction = (id, action) => {
        if (action === 'delete') {
            // Step 1: Trigger the modal by setting the ID of the course to delete
            setDeletingCourseId(id);
            return;
        }

        if (action === 'cancelDelete') {
            // Step 3: Hide the modal
            setDeletingCourseId(null);
            return;
        }

        if (action === 'deleteConfirm') {
            // Step 4: Perform deletion and hide the modal
            setCourses(prevCourses => prevCourses.filter(course => course.id !== id));
            setDeletingCourseId(null);
            return;
        }

        setCourses(prevCourses => prevCourses.map(course => {
            if (course.id === id) {
                switch (action) {
                    case 'enroll':
                        if (currentUser.role === 'student' && !course.enrollments.includes(currentUser.id)) {
                            console.log(`Student ${currentUser.id} enrolled in course ${id}`);
                            // Set initial progress to 5% upon enrollment
                            return { ...course, enrollments: [...course.enrollments, currentUser.id], progress: { ...course.progress, [currentUser.id]: 5 } };
                        }
                        break;
                    case 'complete':
                        if (currentUser.role === 'student' && course.enrollments.includes(currentUser.id)) {
                            console.log(`Student ${currentUser.id} completed course ${id}`);
                            return { ...course, progress: { ...course.progress, [currentUser.id]: 100 } };
                        }
                        break;
                    case 'edit':
                        setCourseToEdit(course);
                        setView('courseForm');
                        break;
                    case 'approve':
                        console.log(`Admin approved course ${id}`);
                        return { ...course, status: 'approved' };
                    case 'reject':
                        console.log(`Admin rejected course ${id}`);
                        return { ...course, status: 'rejected' };
                    default:
                        break;
                }
            }
            return course;
        }));

        // After admin action, navigate back to approvals view
        if (currentUser?.role === 'admin' && (action === 'approve' || action === 'reject')) {
            setView('adminApprovals');
        }
    };

    const handleSaveCourse = (newCourse, isEditing) => {
        setCourses(prevCourses => {
            if (isEditing) {
                return prevCourses.map(course => course.id === newCourse.id ? newCourse : course);
            } else {
                return [newCourse, ...prevCourses];
            }
        });
        setCourseToEdit(null);
        setView('dashboard');
    };

    const handleCancelEdit = () => {
        setCourseToEdit(null);
        setView('dashboard');
    };

    const renderContent = () => {
        if (!currentUser) {
            return <LoginScreen onLogin={handleLogin} />;
        }

        switch (view) {
            case 'courseForm':
                // Allow instructors to view/use the form
                if (currentUser.role === 'instructor') {
                    return <CourseForm
                        courseToEdit={courseToEdit}
                        currentUser={currentUser}
                        onSave={handleSaveCourse}
                        onCancel={handleCancelEdit}
                    />;
                }
                break;
            case 'adminApprovals':
                // Allow admins to view approvals
                if (currentUser.role === 'admin') {
                    return <AdminApprovals courses={courses} onCourseAction={handleCourseAction} />;
                }
                break;
            case 'adminAnalytics':
                // Allow admins to view analytics
                if (currentUser.role === 'admin') {
                    return <AdminAnalytics courses={courses} />;
                }
                break;
            case 'studentProgress':
                // Allow students to view progress
                if (currentUser.role === 'student') {
                    return <StudentProgressView currentUser={currentUser} courses={courses} onAction={handleCourseAction} />;
                }
                break;
            case 'dashboard':
            default:
                // Default dashboard for all roles
                return <Dashboard
                    currentUser={currentUser}
                    courses={courses}
                    onCourseAction={handleCourseAction}
                    onViewChange={setView}
                    courseToEdit={courseToEdit}
                    onSaveCourse={handleSaveCourse}
                    onCancelEdit={handleCancelEdit}
                />;
        }

        // Fallback for unauthorized/invalid view
        return (
            <div className="p-8 text-center min-h-[50vh]">
                <h2 className="text-4xl font-bold text-red-600">Access Denied</h2>
                <p className="text-gray-600 mt-2">You do not have permission to view this page or the page is invalid.</p>
                <Button onClick={() => setView('dashboard')} className="mt-6">Go to Dashboard</Button>
            </div>
        );
    };

    const courseToDelete = courses.find(c => c.id === deletingCourseId);

    return (
        <div className="app-container">
            {/* Embedded CSS Styles replacing Tailwind */}
            <style>{`
                /* Base Styles */
                .app-container {
                    min-height: 100vh;
                    background-color: #f9fafb; /* bg-gray-50 */
                    font-family: 'Inter', sans-serif;
                }
                .container {
                    max-width: 1280px; /* max-w-7xl */
                    margin-left: auto;
                    margin-right: auto;
                    padding-left: 1rem;
                    padding-right: 1rem;
                }
                .p-4 { padding: 1rem; }
                .py-8 { padding-top: 2rem; padding-bottom: 2rem; }
                .mt-6 { margin-top: 1.5rem; }
                .mt-8 { margin-top: 2rem; }
                .mt-10 { margin-top: 2.5rem; }
                .mb-4 { margin-bottom: 1rem; }
                .mb-6 { margin-bottom: 1.5rem; }
                .mb-8 { margin-bottom: 2rem; }
                
                /* Spacing utilities converted for semantic use */
                .space-y-8 > :not([hidden]) ~ :not([hidden]) { margin-top: 2rem; margin-bottom: 0; }
                .space-y-4 > :not([hidden]) ~ :not([hidden]) { margin-top: 1rem; margin-bottom: 0; }
                .space-y-3 > :not([hidden]) ~ :not([hidden]) { margin-top: 0.75rem; margin-bottom: 0; }
                .space-y-2 > :not([hidden]) ~ :not([hidden]) { margin-top: 0.5rem; margin-bottom: 0; }
                .space-x-4 > :not([hidden]) ~ :not([hidden]) { margin-left: 1rem; margin-right: 0; }
                .space-x-3 > :not([hidden]) ~ :not([hidden]) { margin-left: 0.75rem; margin-right: 0; }
                .space-x-2 > :not([hidden]) ~ :not([hidden]) { margin-left: 0.5rem; margin-right: 0; }

                /* Card Styles */
                .card {
                    background-color: white;
                    padding: 1.5rem; /* p-6 */
                    border-radius: 0.75rem; /* rounded-xl */
                    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1); /* shadow-lg */
                    border: 1px solid #f3f4f6; /* border-gray-100 */
                }
                .course-card {
                    display: flex;
                    flex-direction: column;
                    height: 100%;
                    transition: box-shadow 0.3s;
                }
                .course-card:hover {
                    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1); /* hover:shadow-xl */
                }

                /* Button Styles */
                .btn {
                    padding: 0.5rem 1rem;
                    font-weight: 600;
                    transition: all 0.2s;
                    border-radius: 0.5rem;
                    box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.1);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.5rem;
                    cursor: pointer;
                    border: none;
                    text-decoration: none;
                    white-space: nowrap;
                }
                .btn:focus {
                    outline: 2px solid transparent;
                    outline-offset: 2px;
                    box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.5); /* focus:ring-indigo-500 */
                }
                .btn:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }
                .btn-icon { width: 1.25rem; height: 1.25rem; }

                .btn-primary {
                    background-color: #4f46e5; /* indigo-600 */
                    color: white;
                }
                .btn-primary:hover:not(:disabled) { background-color: #4338ca; /* indigo-700 */ }

                .btn-secondary {
                    background-color: #e5e7eb; /* gray-200 */
                    color: #1f2937; /* gray-800 */
                }
                .btn-secondary:hover:not(:disabled) { background-color: #d1d5db; /* gray-300 */ }

                .btn-danger {
                    background-color: #ef4444; /* red-600 */
                    color: white;
                }
                .btn-danger:hover:not(:disabled) { background-color: #dc2626; /* red-700 */ }

                .btn-success {
                    background-color: #10b981; /* green-600 */
                    color: white;
                }
                .btn-success:hover:not(:disabled) { background-color: #059669; /* green-700 */ }
                
                .btn-logout {
                    background-color: #3730a3 !important; /* !bg-indigo-600 */
                    padding: 0.375rem !important;
                    box-shadow: none !important;
                    color: white !important;
                }
                
                /* Header Styles */
                .header {
                    background-color: #3730a3; /* indigo-800 */
                    color: white;
                    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1); /* shadow-xl */
                    position: sticky;
                    top: 0;
                    z-index: 10;
                }
                .header-content {
                    display: flex;
                    flex-wrap: wrap;
                    align-items: center;
                    justify-content: space-between;
                }
                .logo {
                    font-size: 1.5rem; /* text-2xl */
                    font-weight: 700; /* font-bold */
                    letter-spacing: -0.025em; /* tracking-tight */
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                }
                .logo-icon { width: 1.75rem; height: 1.75rem; }

                .header-nav {
                    display: flex;
                    align-items: center;
                    gap: 1rem; /* space-x-4 */
                    margin-top: 0.5rem;
                    padding-bottom: 0.5rem;
                    width: 100%;
                    overflow-x: auto;
                    white-space: nowrap;
                }
                @media (min-width: 768px) { /* md: */
                    .header-nav {
                        margin-top: 0;
                        width: auto;
                    }
                }
                .nav-button {
                    color: white;
                    transition: color 0.15s;
                    font-weight: 500;
                    background: none;
                    border: none;
                    cursor: pointer;
                    padding: 0.5rem 0;
                }
                .nav-button:hover { color: #c7d2fe; /* indigo-200 */ }

                .user-info {
                    margin-left: 1rem;
                    display: flex;
                    align-items: center;
                    gap: 0.75rem; /* space-x-3 */
                    background-color: #4f46e5; /* indigo-700 */
                    padding: 0.5rem;
                    border-radius: 9999px; /* rounded-full */
                }
                .user-icon { width: 1.25rem; height: 1.25rem; }
                .user-name { font-size: 0.875rem; /* text-sm */ font-weight: 500; display: none; }
                @media (min-width: 640px) { /* sm: */
                    .user-name { display: inline; }
                }
                /* Hide 'Logout' text on mobile/small screens */
                .sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border-width: 0; }
                .not-sr-only { display: inline; }
                @media (min-width: 640px) { /* sm: */
                    .not-sr-only { display: none; }
                    .sr-only.sm\:not-sr-only {
                        position: static;
                        width: auto;
                        height: auto;
                        margin: 0;
                        padding: 0;
                        overflow: visible;
                        clip: auto;
                    }
                }


                /* Login Screen */
                .login-container {
                    min-height: 70vh;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 1rem;
                }
                .login-card {
                    max-width: 28rem;
                    width: 100%;
                    text-align: center;
                }
                .login-title { font-size: 1.875rem; font-weight: 800; color: #111827; margin-bottom: 1.5rem; }
                .login-subtitle { color: #4b5563; margin-bottom: 2rem; }
                .login-form { display: flex; flex-direction: column; gap: 1.5rem; }

                .role-selector {
                    display: flex;
                    flex-direction: column;
                    gap: 0.75rem;
                }
                .role-label {
                    display: flex;
                    align-items: center;
                    justify-content: flex-start;
                    padding: 1rem;
                    border-width: 2px;
                    border-radius: 0.75rem;
                    cursor: pointer;
                    transition: all 0.15s;
                }
                .role-label-active {
                    border-color: #4f46e5; /* indigo-600 */
                    background-color: #eef2ff; /* indigo-50 */
                    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
                }
                .role-label-inactive {
                    border-color: #e5e7eb; /* gray-200 */
                }
                .role-label-inactive:hover {
                    border-color: #a5b4fc; /* indigo-400 */
                }
                .role-input {
                    height: 1.25rem;
                    width: 1.25rem;
                    color: #4f46e5;
                }
                .role-name {
                    margin-left: 0.75rem;
                    font-size: 1.125rem;
                    font-weight: 500;
                    text-transform: capitalize;
                }
                .role-detail {
                    margin-left: auto;
                    font-size: 0.875rem;
                    color: #6b7280;
                }
                .btn-login { width: 100%; font-size: 1.125rem; }
                
                /* Dashboard & Section Headers */
                .dashboard-container {
                    padding: 1rem;
                    max-width: 1280px;
                    margin-left: auto;
                    margin-right: auto;
                }
                .dashboard-header-title { font-size: 1.875rem; font-weight: 700; color: #4f46e5; margin-bottom: 1.5rem; }
                .dashboard-section { margin-bottom: 2rem; }
                .section-header { 
                    font-size: 1.5rem; 
                    font-weight: 600; 
                    color: #1f2937; 
                    margin-bottom: 1rem; 
                    display: flex; 
                    align-items: center; 
                    gap: 0.5rem; 
                }
                .header-icon-small { width: 1.25rem; height: 1.25rem; margin-right: 0.25rem; }
                .icon-green-text { color: #059669; }
                .icon-yellow-text { color: #b45309; }
                .icon-red-text { color: #991b1b; }

                /* Course Grid */
                .course-grid {
                    display: grid;
                    grid-template-columns: repeat(1, minmax(0, 1fr));
                    gap: 1.5rem;
                }
                @media (min-width: 768px) { /* md: */
                    .course-grid {
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                    }
                }
                @media (min-width: 1024px) { /* lg: */
                    .course-grid {
                        grid-template-columns: repeat(3, minmax(0, 1fr));
                    }
                }

                /* Course Card Details */
                .card-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    margin-bottom: 0.75rem;
                }
                .course-title {
                    font-size: 1.25rem;
                    font-weight: 700;
                    color: #111827;
                }
                .course-description {
                    font-size: 0.875rem;
                    color: #6b7280;
                    margin-bottom: 1rem;
                    flex-grow: 1;
                }
                .course-details {
                    font-size: 0.875rem;
                    color: #374151;
                }
                .course-details p {
                    font-weight: 600;
                }
                .course-details span {
                    font-weight: 400;
                }

                /* Status Badge */
                .status-badge {
                    display: inline-flex;
                    align-items: center;
                    padding: 0.25rem 0.75rem;
                    font-size: 0.75rem;
                    font-weight: 600;
                    border-radius: 9999px;
                    text-transform: uppercase;
                }
                .status-badge svg {
                    width: 0.75rem;
                    height: 0.75rem;
                    margin-right: 0.25rem;
                }
                .status-approved { background-color: #d1fae5; color: #065f46; } /* green-100/800 */
                .status-pending { background-color: #fef3c7; color: #b45309; } /* yellow-100/800 */
                .status-rejected { background-color: #fee2e2; color: #991b1b; } /* red-100/800 */

                /* Student Actions (Progress) */
                .student-actions {
                    display: flex;
                    flex-direction: column;
                    gap: 0.5rem;
                    margin-top: 1rem;
                }
                .progress-text {
                    font-size: 0.875rem;
                    font-weight: 500;
                    color: #4b5563;
                }
                .progress-bar-container {
                    width: 100%;
                    background-color: #e5e7eb;
                    border-radius: 9999px;
                    height: 0.625rem;
                }
                .progress-bar-fill {
                    background-color: #10b981; /* green-500 */
                    height: 0.625rem;
                    border-radius: 9999px;
                }

                /* Instructor/Admin Actions Layouts */
                .instructor-actions, .approval-actions {
                    display: flex;
                    gap: 0.5rem;
                    margin-top: 1rem;
                }
                
                /* Course Form */
                .form-container {
                    max-width: 48rem; /* max-w-3xl */
                    margin: 0 auto;
                    padding: 1rem;
                }
                .form-header { font-size: 1.875rem; font-weight: 700; color: #4f46e5; margin-bottom: 1.5rem; }
                .form-layout { display: flex; flex-direction: column; gap: 1.5rem; }
                .form-group {
                    margin-bottom: 0.5rem;
                }
                .form-label {
                    display: block;
                    font-size: 0.875rem;
                    font-weight: 500;
                    color: #374151;
                    margin-bottom: 0.25rem;
                }
                .form-input, .form-textarea {
                    width: 100%;
                    padding: 0.5rem 1rem;
                    border: 1px solid #d1d5db;
                    border-radius: 0.5rem;
                    transition: border-color 0.15s, box-shadow 0.15s;
                }
                .form-input:focus, .form-textarea:focus {
                    border-color: #4f46e5;
                    box-shadow: 0 0 0 1px #4f46e5;
                    outline: none;
                }
                .form-textarea {
                    resize: vertical;
                }
                .form-note {
                    font-size: 0.875rem;
                    color: #fbbf24; /* yellow-600 */
                    margin-top: 0.5rem;
                }
                .form-actions {
                    display: flex;
                    justify-content: flex-end;
                    gap: 0.75rem;
                    padding-top: 1rem;
                }

                /* Admin Grid Stats (Dashboard) */
                .admin-grid-stats {
                    display: grid;
                    grid-template-columns: repeat(1, minmax(0, 1fr));
                    gap: 1.5rem;
                }
                @media (min-width: 768px) { /* md: */
                    .admin-grid-stats {
                        grid-template-columns: repeat(3, minmax(0, 1fr));
                    }
                }
                .stat-card {
                    text-align: center;
                    cursor: pointer;
                    transition: all 0.2s;
                    background-color: #f9fafb;
                    border-color: #f3f4f6;
                }
                .stat-card:hover { box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1); }
                .stat-indigo { background-color: #eef2ff; border-color: #c7d2fe; }
                .stat-green { background-color: #ecfdf5; border-color: #a7f3d0; }

                .icon-large-center { width: 2.5rem; height: 2.5rem; margin: 0 auto 0.75rem; }
                .icon-indigo-text { color: #4f46e5; }
                .icon-green-text { color: #059669; }
                .icon-gray-text { color: #4b5563; }
                .stat-title { font-size: 1.25rem; font-weight: 700; color: #1f2937; }
                .stat-indigo .stat-title { color: #3730a3; }
                .stat-green .stat-title { color: #065f46; }
                .stat-subtitle { font-size: 0.875rem; color: #6b7280; }

                .latest-courses-list { display: flex; flex-direction: column; gap: 0.75rem; }
                .latest-course-item { 
                    padding: 0.75rem; 
                    background-color: #f9fafb; 
                    border-radius: 0.5rem; 
                    box-shadow: 0 1px 2px 0 rgba(0,0,0,0.05); 
                    display: flex; 
                    justify-content: space-between; 
                    align-items: center; 
                }
                .course-by-text { font-size: 0.75rem; color: #6b7280; }
                
                /* Admin Approvals */
                .approval-queue-header { font-size: 1.875rem; font-weight: 700; color: #4f46e5; margin-bottom: 1.5rem; }
                .approval-clear-card { text-align: center; padding: 2.5rem 0; }
                .approval-icon { width: 2.5rem; height: 2.5rem; color: #10b981; margin: 0 auto 1rem; }
                .approval-list { display: flex; flex-direction: column; gap: 1rem; }

                .approval-item {
                    display: flex;
                    flex-direction: column;
                    justify-content: space-between;
                    align-items: flex-start;
                }
                @media (min-width: 768px) {
                    .approval-item {
                        flex-direction: row;
                        align-items: center;
                    }
                    .approval-actions {
                        margin-left: 1rem;
                        margin-top: 0;
                    }
                }
                .item-details { flex-grow: 1; }
                .item-title { font-size: 1.25rem; font-weight: 700; color: #111827; }
                .item-instructor { font-size: 0.875rem; color: #4b5563; font-style: italic; }
                .item-description { font-size: 0.875rem; color: #6b7280; margin-top: 0.5rem; }
                
                /* Admin Analytics */
                .analytics-header { font-size: 1.875rem; font-weight: 700; color: #4f46e5; margin-bottom: 1.5rem; display: flex; align-items: center; gap: 0.5rem; }
                .header-icon { width: 1.75rem; height: 1.75rem; margin-right: 0.5rem; }
                .metric-grid {
                    display: grid;
                    grid-template-columns: repeat(1, minmax(0, 1fr));
                    gap: 1.5rem;
                }
                @media (min-width: 640px) { /* sm: */
                    .metric-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
                }
                @media (min-width: 1024px) { /* lg: */
                    .metric-grid { grid-template-columns: repeat(4, minmax(0, 1fr)); }
                }
                .icon-wrapper {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    width: 3rem;
                    height: 3rem;
                    border-radius: 9999px;
                    margin-bottom: 1rem;
                }
                .icon-large { width: 1.5rem; height: 1.5rem; }
                .bg-indigo { background-color: #eef2ff; }
                .icon-indigo-text { color: #6366f1; }
                .bg-green { background-color: #d1fae5; }
                .icon-green-text { color: #10b981; }
                .bg-yellow { background-color: #fef3c7; }
                .icon-yellow-text { color: #f59e0b; }
                .bg-pink { background-color: #fce7f3; }
                .icon-pink-text { color: #ec4899; }
                .label { font-size: 0.875rem; font-weight: 500; color: #6b7280; }
                .value { font-size: 1.875rem; font-weight: 800; color: #111827; margin-top: 0.25rem; }

                .top-courses-list { display: flex; flex-direction: column; gap: 0.75rem; }
                .top-course-item {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    background-color: #f9fafb;
                    padding: 0.75rem;
                    border-radius: 0.5rem;
                    box-shadow: 0 1px 2px 0 rgba(0,0,0,0.05);
                }
                .enrollment-count { color: #4f46e5; font-weight: 700; }

                /* Student Progress View */
                .progress-header { font-size: 1.875rem; font-weight: 700; color: #4f46e5; margin-bottom: 1.5rem; display: flex; align-items: center; gap: 0.5rem; }
                .summary-card { margin-bottom: 2rem; background-color: #eef2ff; border: 1px solid #c7d2fe; }
                .summary-stats { display: flex; justify-content: space-between; align-items: center; }
                .summary-stats .stat-value { font-size: 3rem; font-weight: 800; color: #3730a3; margin-top: 0.25rem; }
                .summary-stats .stat-label { font-size: 1.125rem; font-weight: 500; color: #4b5563; }
                
                .progress-detail-list { display: flex; flex-direction: column; gap: 1rem; }
                .detail-item { 
                    display: flex; 
                    flex-wrap: wrap; 
                    justify-content: space-between; 
                    align-items: center;
                }
                .detail-info { flex-grow: 1; min-width: 200px; }
                .detail-title { font-size: 1.25rem; font-weight: 700; color: #111827; }
                .detail-instructor { font-size: 0.875rem; color: #6b7280; }
                
                .detail-item-progress-wrapper {
                    width: 100%;
                    min-width: 150px;
                    margin: 0.5rem 0;
                }
                @media (min-width: 768px) {
                    .detail-item-progress-wrapper {
                        width: 33.333333%;
                        margin: 0 1rem;
                    }
                }

                .detail-item-progress-bar {
                    width: 100%;
                    background-color: #e5e7eb;
                    border-radius: 9999px;
                    height: 0.75rem;
                }
                .detail-item-progress-fill {
                    background-color: #6366f1; /* indigo-500 */
                    height: 0.75rem;
                    border-radius: 9999px;
                }
                .detail-item-percent {
                    font-size: 1.125rem;
                    font-weight: 700;
                    color: #4f46e5;
                    width: 3rem;
                    text-align: right;
                }
                .detail-item .btn {
                    margin-left: 1rem;
                }
                
                /* Modal Styles */
                .confirmation-modal {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background-color: rgba(0, 0, 0, 0.5);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    z-index: 1000;
                }
            `}</style>
            <meta name="viewport" content="width=device-width, initial-scale=1.0" />

            {/* Custom Modal for deletion confirmation, using Card and Button components */}
            {deletingCourseId !== null && courseToDelete && (
                <div className="confirmation-modal">
                    <Card className="w-11/12 max-w-sm text-center">
                        <h3 className="text-xl font-bold text-red-600 mb-4">Confirm Deletion</h3>
                        <p className="mb-6">Are you sure you want to delete the course **{courseToDelete.title}**? This action cannot be undone.</p>
                        <div className="flex justify-center space-x-4">
                            <Button variant="secondary" onClick={() => handleCourseAction(deletingCourseId, 'cancelDelete')}>
                                Cancel
                            </Button>
                            <Button variant="danger" onClick={() => handleCourseAction(deletingCourseId, 'deleteConfirm')}>
                                Delete
                            </Button>
                        </div>
                    </Card>
                </div>
            )}

            <Header currentUser={currentUser} onLogout={handleLogout} onViewChange={setView} />
            <main className="py-8">
                {renderContent()}
            </main>
        </div>
    );
}
