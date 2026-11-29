import {publicRequest,authorizedRequest} from './requete.js';
import { getStoredSession } from './session.js';

export {getStoredSession,saveStoredSession,clearStoredSession} from './session.js';

export async function loginRequest({ email, password }) {
    const payload = await publicRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
    });
    return payload.data;
}

export async function registerRequest({name,email,password,password_confirmation}) {
    const payload = await publicRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password, password_confirmation }),
    });
    return payload.data;
}

export async function logoutRequest(refreshToken) {
    if (!refreshToken) {
        return;
    }
    await publicRequest('/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refresh_token: refreshToken }),
    });
}

export async function getMeRequest(onSessionUpdate) {
    const payload = await authorizedRequest('/auth/me', {}, onSessionUpdate);
    return payload.data;
}

export async function forgotPasswordRequest(email) {
    const payload = await publicRequest('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
    });
    return payload.data;
}

export async function resendVerificationRequest(onSessionUpdate) {
    const payload = await authorizedRequest('/auth/email/verification-notification',{
            method: 'POST' 
        },
        onSessionUpdate
    );
    return payload.data;
}

export async function verifyEmailRequest(token) {
    const payload = await publicRequest('/auth/email/verify', {
        method: 'POST',
        body: JSON.stringify({ token }),
    });
    return payload.data;
}

export async function getPublishedCourses({ page = 1, perPage = 9, search = '' } = {}) {
    const params = new URLSearchParams({
        page: String(page),
        per_page: String(perPage),
    });
    if (search.trim()) {
        params.set('search', search.trim());
    }
    return publicRequest(`/courses/catalog?${params.toString()}`);
}

export async function getPublishedCourse(courseId) {
    const payload = await publicRequest(`/courses/catalog/${courseId}`);
    return payload.data;
}

function courseReadRequest(path, onSessionUpdate) {
    return getStoredSession()?.access_token
        ? authorizedRequest(path, {}, onSessionUpdate)
        : publicRequest(path);
}

export async function getCourseForDisplay(courseId, onSessionUpdate) {
    try {
        return await getPublishedCourse(courseId);
    } catch (error) {
        const role = getStoredSession()?.user?.role;
        if (error.status !== 404 || !['teacher', 'admin'].includes(role)) {
            throw error;
        }
        const payload = await authorizedRequest(`/courses/${courseId}`, {}, onSessionUpdate);
        return payload.data;
    }
}

export async function getCourseModules(courseId, page = 1, perPage = 100, onSessionUpdate) {
    const params = new URLSearchParams({
        page: String(page),
        per_page: String(perPage),
    });
    return courseReadRequest(`/courses/${courseId}/modules?${params.toString()}`, onSessionUpdate);
}

export async function getModuleLessons(moduleId, onSessionUpdate) {
    const payload = await courseReadRequest(`/courses/modules/${moduleId}/lessons`, onSessionUpdate);
    return payload.data;
}

export async function getMyEnrollments({ page = 1, perPage = 100 } = {}, onSessionUpdate) {
  const params = new URLSearchParams({page: String(page),per_page: String(perPage)});
  return authorizedRequest(`/enrollments/me?${params.toString()}`, {}, onSessionUpdate);
}

export async function selfEnrollCourse(courseId, onSessionUpdate) {
    const payload = await authorizedRequest(`/courses/${courseId}/enroll`,{ 
            method: 'POST' 
        },
        onSessionUpdate
    );
    return payload.data;
}

export async function updateLessonProgress(enrollmentId,lessonId,completed,onSessionUpdate)
 {
  const payload = await authorizedRequest(`/enrollments/${enrollmentId}/lessons/${lessonId}/progress`,{
      method: 'PUT',
      body: JSON.stringify({ completed }),
    },
    onSessionUpdate
  );
  return payload.data;
}


export async function updateProfileRequest(name, onSessionUpdate) {
  const payload = await authorizedRequest('/auth/profile', {
    method: 'PATCH',
    body: JSON.stringify({ name }),
  }, onSessionUpdate);
  return payload.data;
}

export async function changePasswordRequest(body, onSessionUpdate) {
  const payload = await authorizedRequest('/auth/password', {
    method: 'PATCH',
    body: JSON.stringify(body),
  }, onSessionUpdate);
  return payload.data;
}

export async function getAllCoursesRequest(onSessionUpdate) {
  return authorizedRequest('/courses', {}, onSessionUpdate);
}

export async function createCourseRequest(body, onSessionUpdate) {
  const payload = await authorizedRequest('/courses', {
    method: 'POST',
    body: JSON.stringify(body),
  }, onSessionUpdate);
  return payload.data;
}

export async function publishCourseRequest(courseId, onSessionUpdate) {
  const payload = await authorizedRequest(`/courses/${courseId}/publish`, { method: 'POST' }, onSessionUpdate);
  return payload.data;
}

export async function deleteCourseRequest(courseId, onSessionUpdate) {
  await authorizedRequest(`/courses/${courseId}`, { method: 'DELETE' }, onSessionUpdate);
}

export async function getUsersRequest(onSessionUpdate, { page = 1, perPage = 12, search = '', role = '' } = {}) {
  const params = new URLSearchParams({ page: String(page), per_page: String(perPage) });
  if (search.trim()) params.set('search', search.trim());
  if (role) params.set('role', role);
  return authorizedRequest(`/users?${params.toString()}`, {}, onSessionUpdate);
}

export async function createUserRequest(body, onSessionUpdate) {
  const payload = await authorizedRequest('/users', {
    method: 'POST',
    body: JSON.stringify(body),
  }, onSessionUpdate);
  return payload.data;
}

export async function updateUserRoleRequest(userId, role, onSessionUpdate) {
  const payload = await authorizedRequest(`/users/${userId}/role`, {
    method: 'PATCH',
    body: JSON.stringify({ role }),
  }, onSessionUpdate);
  return payload.data;
}

export async function updateUserActiveRequest(userId, is_active, onSessionUpdate) {
  const payload = await authorizedRequest(`/users/${userId}/active`, {
    method: 'PATCH',
    body: JSON.stringify({ is_active }),
  }, onSessionUpdate);
  return payload.data;
}

export async function revokeUserSessionsRequest(userId, onSessionUpdate) {
  await authorizedRequest(`/users/${userId}/revoke-sessions`, { method: 'POST' }, onSessionUpdate);
}

export async function enrollStudentRequest(courseId, email, onSessionUpdate) {
  const payload = await authorizedRequest(
    `/courses/${courseId}/enrollments`,
    { method: 'POST', body: JSON.stringify({ email }) },
    onSessionUpdate
  );
  return payload.data;
}

export async function updateCourseRequest(courseId, body, onSessionUpdate) {
  const payload = await authorizedRequest(`/courses/${courseId}`, {
    method: 'PATCH', body: JSON.stringify(body),
  }, onSessionUpdate);
  return payload.data;
}

export async function createModuleRequest(courseId, body, onSessionUpdate) {
  const payload = await authorizedRequest(`/courses/${courseId}/modules`, {
    method: 'POST', body: JSON.stringify(body),
  }, onSessionUpdate);
  return payload.data;
}

export async function createLessonRequest(moduleId, body, onSessionUpdate) {
  const payload = await authorizedRequest(`/courses/modules/${moduleId}/lessons`, {
    method: 'POST', body: JSON.stringify(body),
  }, onSessionUpdate);
  return payload.data;
}
