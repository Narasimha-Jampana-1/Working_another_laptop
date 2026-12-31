import { useEffect, useState } from 'react'
import { apiRequest } from '../api/client.js'
import './Dashboard.css'

const CATEGORIES = ['All', 'Frontend', 'Programming', 'Design', 'Backend', 'Full Stack']

export default function Dashboard({ user, onLogout }) {
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [courses, setCourses] = useState([])
  const [joinedCourseIds, setJoinedCourseIds] = useState([])
  const [progressByCourse, setProgressByCourse] = useState({})

  useEffect(() => {
    async function loadData() {
      const [allCourses, joined] = await Promise.all([
        apiRequest('/api/courses'),
        apiRequest(`/api/users/${user.id}/courses`),
      ])
      setCourses(allCourses)
      setJoinedCourseIds(joined.map((item) => item.course_id))
      setProgressByCourse(
        Object.fromEntries(joined.map((item) => [item.course_id, item.completed_lessons])),
      )
    }
    loadData()
  }, [user.id])

  const joinedCourses = courses.filter((course) =>
    joinedCourseIds.includes(course.id),
  )

  const filteredCatalog =
    selectedCategory === 'All'
      ? courses
      : courses.filter((course) => course.category === selectedCategory)

  const handleJoinCourse = async (courseId) => {
    if (joinedCourseIds.includes(courseId)) return
    await apiRequest(`/api/users/${user.id}/courses/join`, {
      method: 'POST',
      body: JSON.stringify({ course_id: courseId }),
    })
    setJoinedCourseIds((prev) => [...prev, courseId])
    setProgressByCourse((prev) => ({
      ...prev,
      [courseId]: prev[courseId] ?? 0,
    }))
  }

  const handleLeaveCourse = async (courseId) => {
    await apiRequest(`/api/users/${user.id}/courses/${courseId}`, {
      method: 'DELETE',
    })
    setJoinedCourseIds((prev) => prev.filter((id) => id !== courseId))
  }

  const handleAdvanceLesson = async (course) => {
    await apiRequest(`/api/users/${user.id}/courses/${course.id}/progress`, {
      method: 'PATCH',
    })
    setProgressByCourse((prev) => {
      const current = prev[course.id] ?? 0
      const next = Math.min(current + 1, course.lessons)
      return { ...prev, [course.id]: next }
    })
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="dashboard-title-group">
          <span className="dashboard-badge">Learning Hub</span>
          <h1>Dashboard</h1>
          <p className="dashboard-subtitle">
            Signed in as <strong>{user.email}</strong>
          </p>
        </div>

        <button type="button" className="logout-button" onClick={onLogout}>
          Sign out
        </button>
      </header>

      <section className="dashboard-stats" aria-label="Course statistics">
        <div className="stat-card">
          <span className="stat-label">Joined Courses</span>
          <strong className="stat-value">{joinedCourses.length}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Available Courses</span>
          <strong className="stat-value">{courses.length}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Lessons Completed</span>
          <strong className="stat-value">
            {joinedCourses.reduce(
              (sum, course) => sum + (progressByCourse[course.id] ?? 0),
              0,
            )}
          </strong>
        </div>
      </section>

      <section className="dashboard-section" aria-labelledby="joined-courses-heading">
        <div className="section-header">
          <div>
            <h2 id="joined-courses-heading">My Joined Courses</h2>
            <p className="section-description">
              Courses you join appear here with lesson progress tracking.
            </p>
          </div>
          <span className="section-count">{joinedCourses.length} enrolled</span>
        </div>

        {joinedCourses.length === 0 ? (
          <div className="empty-joined">
            <p>You have not joined any courses yet.</p>
            <span>Click &ldquo;Join Course&rdquo; on any course below to start learning.</span>
          </div>
        ) : (
          <div className="course-grid">
            {joinedCourses.map((course) => {
              const completed = progressByCourse[course.id] ?? 0
              const percentage = Math.round((completed / course.lessons) * 100)
              const isCompleted = completed >= course.lessons

              return (
                <article key={course.id} className="course-card course-card--joined">
                  <div className="course-card-top">
                    <span className="course-category">{course.category}</span>
                    <span className="joined-pill">Joined</span>
                  </div>

                  <h3>{course.title}</h3>
                  <p className="course-description">{course.description}</p>

                  <div className="course-meta">
                    <span>{course.instructor}</span>
                    <span>
                      {completed} / {course.lessons} lessons
                    </span>
                  </div>

                  <div className="progress-track" aria-label={`${percentage}% complete`}>
                    <div
                      className="progress-fill"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  <div className="course-actions">
                    <button
                      type="button"
                      className="primary-action"
                      onClick={() => handleAdvanceLesson(course)}
                      disabled={isCompleted}
                    >
                      {isCompleted ? 'Completed' : 'Complete Next Lesson'}
                    </button>
                    <button
                      type="button"
                      className="secondary-action"
                      onClick={() => handleLeaveCourse(course.id)}
                    >
                      Leave
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>

      <section className="dashboard-section" aria-labelledby="browse-courses-heading">
        <div className="section-header">
          <div>
            <h2 id="browse-courses-heading">Explore Courses</h2>
            <p className="section-description">
              Browse available courses and join the ones you want to take.
            </p>
          </div>

          <div className="category-filters" role="group" aria-label="Filter courses by category">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                className={
                  selectedCategory === category
                    ? 'filter-chip filter-chip--active'
                    : 'filter-chip'
                }
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="course-grid">
          {filteredCatalog.map((course) => {
            const isJoined = joinedCourseIds.includes(course.id)

            return (
              <article key={course.id} className="course-card">
                <div className="course-card-top">
                  <span className="course-category">{course.category}</span>
                  <span className="course-level">{course.level}</span>
                </div>

                <h3>{course.title}</h3>
                <p className="course-description">{course.description}</p>

                <div className="course-meta">
                  <span>{course.instructor}</span>
                  <span>
                    {course.duration} · {course.lessons} lessons
                  </span>
                </div>

                <div className="course-actions">
                  <button
                    type="button"
                    className={isJoined ? 'joined-button' : 'primary-action'}
                    onClick={() => handleJoinCourse(course.id)}
                    disabled={isJoined}
                  >
                    {isJoined ? 'Joined ✓' : 'Join Course'}
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      </section>
    </div>
  )
}