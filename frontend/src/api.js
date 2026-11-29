

const API_BASE_URL = 'http://127.0.0.1:8000';

// Fetch all students
export async function getStudents() {
  const response = await fetch(`${API_BASE_URL}/api/students`);

  if (!response.ok) {
    throw new Error('Failed to fetch students');
  }

  return response.json();
}

// Add a new student
export async function createStudent(studentData) {
  const response = await fetch(`${API_BASE_URL}/api/students`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(studentData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to add student');
  }

  return response.json();
}
// Delete a student
export async function deleteStudent(studentId) {
  const response = await fetch(
    `${API_BASE_URL}/api/students/${studentId}`,
    {
      method: 'DELETE',
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to delete student');
  }

  return response.json();
}
// Update a student
export async function updateStudent(studentId, studentData) {
  const response = await fetch(
    `${API_BASE_URL}/api/students/${studentId}`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(studentData),
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to update student');
  }

  return response.json();
}
// Predict student academic risk
export async function predictRisk(studentData) {
  const response = await fetch(
    `${API_BASE_URL}/api/predict-risk`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(studentData),
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Risk prediction failed');
  }

  return response.json();
}

// Get AI explainability results
export async function explainRisk(studentData) {
  const response = await fetch(
    `${API_BASE_URL}/api/explain-risk`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(studentData),
    }
  )

  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.detail || 'Explainability request failed')
  }

  return response.json()
}
