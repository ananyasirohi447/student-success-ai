
import { useEffect, useState } from 'react'
import {
  getStudents,
  createStudent,
  updateStudent,
  deleteStudent,
  predictRisk,
  explainRisk
} from './api'
import './App.css'

const performance = [
  { month: 'Jan', value: 48 },
  { month: 'Feb', value: 58 },
  { month: 'Mar', value: 54 },
  { month: 'Apr', value: 68 },
  { month: 'May', value: 73 },
  { month: 'Jun', value: 82 },
]

const emptyForm = {
  student_id: '',
  name: '',
  attendance: '',
  score: '',
  risk: 'Low',
}

function App() {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState(emptyForm)
  const [editingStudent, setEditingStudent] = useState(null)

  // AI Prediction states
  const [predictionData, setPredictionData] = useState({
    G1: '',
    G2: '',
    absences: '',
    studytime: '2',
    failures: '0',
    age: '17',
  })

  const [prediction, setPrediction] = useState(null)
  const [predicting, setPredicting] = useState(false)
  const [predictionError, setPredictionError] = useState('')

  // AI Explainability states
  const [explanations, setExplanations] = useState(null)
  const [explaining, setExplaining] = useState(false)
  const [explanationError, setExplanationError] = useState('')

  // Intervention recommendations
  const getInterventions = (risk) => {
    const recommendations = {
      High: [
        'Schedule individual mentoring sessions with the student.',
        'Provide additional academic support and remedial classes.',
        'Contact parents or guardians to discuss academic progress.',
        'Monitor attendance and academic performance weekly.',
        'Create a personalized academic improvement plan.'
      ],

      Medium: [
        'Arrange weekly academic progress reviews.',
        'Encourage consistent study habits.',
        'Monitor attendance and assignment completion.',
        'Provide additional practice materials.',
        'Schedule periodic teacher-student discussions.'
      ],

      Low: [
        'Encourage the student to maintain consistent performance.',
        'Provide advanced learning opportunities.',
        'Recognize academic achievements.',
        'Encourage participation in extracurricular activities.'
      ]
    }

    return recommendations[risk] || []
  }

  // Fetch students
  const loadStudents = async () => {
    try {
      setError('')
      const data = await getStudents()
      setStudents(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadStudents()
  }, [])

  // Handle student form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  // Handle AI prediction form input changes
  const handlePredictionInputChange = (e) => {
    const { name, value } = e.target

    setPredictionData((previous) => ({
      ...previous,
      [name]: value,
    }))

    setPrediction(null)
    setExplanations(null)
    setPredictionError('')
    setExplanationError('')
  }

  // Predict student academic risk
  const handlePredictRisk = async (e) => {
    e.preventDefault()

    setPredicting(true)
    setPredictionError('')
    setPrediction(null)
    setExplanations(null)
    setExplanationError('')

    try {
      const result = await predictRisk({
        G1: Number(predictionData.G1),
        G2: Number(predictionData.G2),
        absences: Number(predictionData.absences),
        studytime: Number(predictionData.studytime),
        failures: Number(predictionData.failures),
        age: Number(predictionData.age),
      })

      setPrediction(result)
    } catch (err) {
      setPredictionError(err.message)
    } finally {
      setPredicting(false)
    }
  }

  // Get SHAP explanations
  const handleExplainRisk = async () => {
    setExplaining(true)
    setExplanationError('')
    setExplanations(null)

    try {
      const result = await explainRisk({
        G1: Number(predictionData.G1),
        G2: Number(predictionData.G2),
        absences: Number(predictionData.absences),
        studytime: Number(predictionData.studytime),
        failures: Number(predictionData.failures),
        age: Number(predictionData.age),
      })

      setExplanations(result.explanations)
    } catch (err) {
      setExplanationError(err.message)
    } finally {
      setExplaining(false)
    }
  }

  // Add or update student
  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    const studentData = {
      name: formData.name,
      attendance: Number(formData.attendance),
      score: Number(formData.score),
      risk: formData.risk,
    }

    try {
      if (editingStudent) {
        await updateStudent(editingStudent, studentData)
        alert('Student updated successfully!')
      } else {
        await createStudent({
          ...studentData,
          student_id: formData.student_id,
        })
        alert('Student added successfully!')
      }

      setFormData(emptyForm)
      setEditingStudent(null)
      await loadStudents()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  // Load student details for editing
  const handleEdit = (student) => {
    setEditingStudent(student.student_id)

    setFormData({
      student_id: student.student_id,
      name: student.name,
      attendance: String(student.attendance),
      score: String(student.score),
      risk: student.risk,
    })

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    })
  }

  // Cancel editing
  const handleCancelEdit = () => {
    setEditingStudent(null)
    setFormData(emptyForm)
    setError('')
  }

  // Delete student
  const handleDelete = async (studentId) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete student ${studentId}?`
    )

    if (!confirmed) return

    try {
      setError('')
      await deleteStudent(studentId)
      await loadStudents()
      alert('Student deleted successfully!')

      if (editingStudent === studentId) {
        handleCancelEdit()
      }
    } catch (err) {
      setError(err.message)
    }
  }

  // Dashboard statistics
  const totalStudents = students.length

  const highRisk = students.filter(
    (student) => student.risk?.toLowerCase() === 'high'
  ).length

  const mediumRisk = students.filter(
    (student) => student.risk?.toLowerCase() === 'medium'
  ).length

  const lowRisk = students.filter(
    (student) => student.risk?.toLowerCase() === 'low'
  ).length

  // Current intervention recommendations
  const interventionRecommendations = prediction
    ? getInterventions(prediction.predicted_risk)
    : []

  return (
    <div className="app">

      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">✦</div>
          <div>
            <h2>StudentSuccess<span>AI</span></h2>
            <small>INTELLIGENCE PLATFORM</small>
          </div>
        </div>

        <p className="menu-label">MAIN MENU</p>

        <nav>
          <a className="active" href="#dashboard">▦ <span>Dashboard</span></a>
          <a href="#students">♙ <span>Students</span></a>
          <a href="#predictions">⌁ <span>Risk Predictions</span></a>
          <a href="#explainability">✧ <span>AI Explainability</span></a>
          <a href="#interventions">♡ <span>Interventions</span></a>
          <a href="#reports">▤ <span>Reports</span></a>
        </nav>

        <div className="sidebar-bottom">
          <div className="admin-avatar">AD</div>
          <div>
            <strong>Admin User</strong>
            <small>Administrator</small>
          </div>
        </div>
      </aside>

      {/* MAIN DASHBOARD */}
      <main className="main-content" id="dashboard">

        <header className="topbar">
          <div>
            <p className="eyebrow">OVERVIEW / DASHBOARD</p>
            <h1>Student Success Dashboard</h1>
            <p className="subtitle">
              Monitor student performance and identify students who need support.
            </p>
          </div>

          <div className="top-actions">
            <span className="status"><i /> System Active</span>
            <div className="profile">AD</div>
          </div>
        </header>

        {/* WELCOME SECTION */}
        <section className="welcome">
          <div>
            <p>STUDENT ANALYTICS</p>
            <h2>Early insights. Better outcomes.</h2>
            <span>
              Use AI-powered insights to support every student's academic journey.
            </span>
          </div>
          <div className="welcome-art">✦</div>
        </section>

        {/* STATISTICS */}
        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-top">
              <span>Total Students</span>
              <b className="stat-icon blue">♙</b>
            </div>
            <h2>{loading ? '...' : totalStudents}</h2>
            <small>Students in the database</small>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>High Risk</span>
              <b className="stat-icon red">!</b>
            </div>
            <h2>{loading ? '...' : highRisk}</h2>
            <small className="red-text">Require immediate attention</small>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Medium Risk</span>
              <b className="stat-icon orange">◷</b>
            </div>
            <h2>{loading ? '...' : mediumRisk}</h2>
            <small>Need regular monitoring</small>
          </div>

          <div className="stat-card">
            <div className="stat-top">
              <span>Low Risk</span>
              <b className="stat-icon green">✓</b>
            </div>
            <h2>{loading ? '...' : lowRisk}</h2>
            <small className="green-text">Performing steadily</small>
          </div>
        </section>

        {/* ANALYTICS */}
        <section className="analytics-grid">
          <div className="panel performance-panel">
            <div className="panel-heading">
              <div>
                <h3>Academic Performance</h3>
                <p>Sample average student score over time</p>
              </div>
              <span className="tag">SAMPLE DATA</span>
            </div>

            <div className="chart">
              <div className="y-labels">
                <span>100</span>
                <span>75</span>
                <span>50</span>
                <span>25</span>
                <span>0</span>
              </div>

              <div className="chart-area">
                {[100, 75, 50, 25, 0].map((n) => (
                  <div className="grid-line" key={n}>
                    <span>{n}</span>
                  </div>
                ))}

                <div className="bars">
                  {performance.map((item) => (
                    <div className="bar-column" key={item.month}>
                      <div
                        className="bar"
                        style={{ height: `${item.value}%` }}
                        title={`${item.value}%`}
                      />
                      <small>{item.month}</small>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="panel risk-panel">
            <div className="panel-heading">
              <div>
                <h3>Risk Distribution</h3>
                <p>Student risk classification</p>
              </div>
            </div>

            <div className="risk-visual">
              <div className="donut">
                <div>
                  <strong>{loading ? '...' : totalStudents}</strong>
                  <small>Students</small>
                </div>
              </div>
            </div>

            <div className="legend">
              <div>
                <i className="dot red-dot" /> High Risk
                <strong>{highRisk}</strong>
              </div>
              <div>
                <i className="dot orange-dot" /> Medium Risk
                <strong>{mediumRisk}</strong>
              </div>
              <div>
                <i className="dot green-dot" /> Low Risk
                <strong>{lowRisk}</strong>
              </div>
            </div>
          </div>
        </section>

        {/* AI RISK PREDICTION */}
        <section className="panel students-panel" id="predictions">
          <div className="panel-heading">
            <div>
              <h3>AI Student Risk Prediction</h3>
              <p>Enter academic details to estimate a student's risk level</p>
            </div>
            <span className="tag">RANDOM FOREST MODEL</span>
          </div>

          <form onSubmit={handlePredictRisk} className="student-form">
            <input
              type="number"
              name="G1"
              placeholder="First Period Grade (0–20)"
              min="0"
              max="20"
              step="any"
              value={predictionData.G1}
              onChange={handlePredictionInputChange}
              required
            />

            <input
              type="number"
              name="G2"
              placeholder="Second Period Grade (0–20)"
              min="0"
              max="20"
              step="any"
              value={predictionData.G2}
              onChange={handlePredictionInputChange}
              required
            />

            <input
              type="number"
              name="absences"
              placeholder="Number of Absences"
              min="0"
              value={predictionData.absences}
              onChange={handlePredictionInputChange}
              required
            />

            <select
              name="studytime"
              value={predictionData.studytime}
              onChange={handlePredictionInputChange}
            >
              <option value="1">Study Time: Less than 2 hours</option>
              <option value="2">Study Time: 2–5 hours</option>
              <option value="3">Study Time: 5–10 hours</option>
              <option value="4">Study Time: More than 10 hours</option>
            </select>

            <input
              type="number"
              name="failures"
              placeholder="Past Class Failures (0–4)"
              min="0"
              max="4"
              value={predictionData.failures}
              onChange={handlePredictionInputChange}
              required
            />

            <input
              type="number"
              name="age"
              placeholder="Student Age (15–22)"
              min="15"
              max="22"
              value={predictionData.age}
              onChange={handlePredictionInputChange}
              required
            />

            <button type="submit" disabled={predicting}>
              {predicting ? 'Predicting...' : 'Predict Student Risk'}
            </button>
          </form>

          {predictionError && (
            <p className="red-text">Error: {predictionError}</p>
          )}

          {prediction && (
            <div className="prediction-result">
              <h3>Predicted Risk: {prediction.predicted_risk}</h3>
              <p>Model probability estimates:</p>

              {Object.entries(prediction.probabilities).map(([risk, probability]) => (
                <p key={risk}>
                  {risk}: {probability}%
                </p>
              ))}
            </div>
          )}
        </section>

        {/* AI EXPLAINABILITY */}
        <section className="panel students-panel" id="explainability">
          <div className="panel-heading">
            <div>
              <h3>AI Explainability</h3>
              <p>Understand which factors influence the student's risk prediction</p>
            </div>
            <span className="tag">SHAP ANALYSIS</span>
          </div>

          <button
            type="button"
            onClick={handleExplainRisk}
            disabled={explaining || !prediction}
          >
            {explaining ? 'Analyzing...' : 'Explain AI Prediction'}
          </button>

          {!prediction && (
            <p>First generate a student risk prediction to view its explanation.</p>
          )}

          {explanationError && (
            <p className="red-text">Error: {explanationError}</p>
          )}

          {explanations && (
            <div className="explanation-results">
              <h4>Feature Contributions</h4>
              <p>
                Positive and negative values show how features influence
                each risk category.
              </p>

              {Object.entries(explanations).map(([category, features]) => (
                <div key={category}>
                  <h4>{category} Risk</h4>

                  {Object.entries(features).map(([feature, value]) => (
                    <div key={feature}>
                      <span>{feature}</span>
                      <strong>
                        {value > 0 ? '+' : ''}{value}
                      </strong>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* AI INTERVENTION RECOMMENDATIONS */}
        <section className="panel students-panel" id="interventions">
          <div className="panel-heading">
            <div>
              <h3>AI Intervention Recommendations</h3>
              <p>Suggested actions based on the predicted student risk level</p>
            </div>
            <span className="tag">PERSONALIZED SUPPORT</span>
          </div>

          {!prediction && (
            <p>
              Generate a student risk prediction to receive intervention recommendations.
            </p>
          )}

          {prediction && (
            <div className="intervention-results">
              <h4>
                Recommended Actions for {prediction.predicted_risk} Risk
              </h4>

              <p>
                The following actions are suggested to support the student's
                academic progress.
              </p>

              <ul>
                {interventionRecommendations.map((recommendation, index) => (
                  <li key={index}>
                    {recommendation}
                  </li>
                ))}
              </ul>

              <small>
                These are rule-based suggestions, not independently generated AI decisions.
                Educators should review them before taking action.
              </small>
            </div>
          )}
        </section>

        {/* ADD / EDIT STUDENT FORM */}
        <section className="panel students-panel">
          <div className="panel-heading">
            <div>
              <h3>{editingStudent ? 'Edit Student' : 'Add New Student'}</h3>
              <p>
                {editingStudent
                  ? `Update details for ${editingStudent}`
                  : 'Enter student academic details'}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="student-form">
            <input
              type="text"
              name="student_id"
              placeholder="Student ID"
              value={formData.student_id}
              onChange={handleInputChange}
              disabled={Boolean(editingStudent)}
              required
            />

            <input
              type="text"
              name="name"
              placeholder="Student Name"
              value={formData.name}
              onChange={handleInputChange}
              required
            />

            <input
              type="number"
              name="attendance"
              placeholder="Attendance (%)"
              min="0"
              max="100"
              value={formData.attendance}
              onChange={handleInputChange}
              required
            />

            <input
              type="number"
              name="score"
              placeholder="Average Score (%)"
              min="0"
              max="100"
              value={formData.score}
              onChange={handleInputChange}
              required
            />

            <select
              name="risk"
              value={formData.risk}
              onChange={handleInputChange}
            >
              <option value="Low">Low Risk</option>
              <option value="Medium">Medium Risk</option>
              <option value="High">High Risk</option>
            </select>

            <button type="submit" disabled={saving}>
              {saving
                ? 'Saving...'
                : editingStudent
                  ? 'Update Student'
                  : 'Add Student'}
            </button>

            {editingStudent && (
              <button
                type="button"
                className="view-button"
                onClick={handleCancelEdit}
              >
                Cancel Edit
              </button>
            )}
          </form>
        </section>

        {/* STUDENT RECORDS TABLE */}
        <section className="panel students-panel" id="students">
          <div className="panel-heading">
            <div>
              <h3>Recent Student Records</h3>
              <p>Live student performance and risk levels</p>
            </div>

            <button className="view-button" onClick={loadStudents}>
              Refresh records ↻
            </button>
          </div>

          {loading && <p>Loading student records...</p>}

          {error && <p className="red-text">Error: {error}</p>}

          {!loading && !error && (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>STUDENT ID</th>
                    <th>STUDENT NAME</th>
                    <th>ATTENDANCE</th>
                    <th>AVERAGE SCORE</th>
                    <th>RISK LEVEL</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {students.length === 0 ? (
                    <tr>
                      <td colSpan="6">No student records found.</td>
                    </tr>
                  ) : (
                    students.map((student) => (
                      <tr key={student.student_id}>
                        <td>{student.student_id}</td>
                        <td className="student-name">{student.name}</td>
                        <td>{student.attendance}%</td>
                        <td>{student.score}%</td>
                        <td>
                          <span className={`risk-badge ${(student.risk || 'unknown').toLowerCase()}`}>
                            {student.risk} Risk
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className="view-button"
                            onClick={() => handleEdit(student)}
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            className="view-button"
                            onClick={() => handleDelete(student.student_id)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer>
          StudentSuccess AI · Explainable AI for Student Success Prediction & Early Intervention
        </footer>

      </main>
    </div>
  )
}

export default App
