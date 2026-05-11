import API from "../../utils/api";
import { ADMIN_LOGIN, FACULTY_LOGIN, STUDENT_LOGIN, LOGOUT, SET_ERRORS, SET_LOADING } from "../actionTypes";

export const adminLogin = (formData, navigate) => async (dispatch) => {
  dispatch({ type: SET_LOADING, payload: true });
  try {
    const { data } = await API.post("/admin/login", formData);
    dispatch({ type: ADMIN_LOGIN, payload: data });
    navigate(data.result.passwordUpdated ? "/admin/dashboard" : "/admin/update-password");
  } catch (e) {
    dispatch({ type: SET_ERRORS, payload: e.response?.data || { backendError: "Server error" } });
  } finally { dispatch({ type: SET_LOADING, payload: false }); }
};

export const facultyLogin = (formData, navigate) => async (dispatch) => {
  dispatch({ type: SET_LOADING, payload: true });
  try {
    const { data } = await API.post("/faculty/login", formData);
    dispatch({ type: FACULTY_LOGIN, payload: data });
    navigate(data.result.passwordUpdated ? "/faculty/dashboard" : "/faculty/update-password");
  } catch (e) {
    dispatch({ type: SET_ERRORS, payload: e.response?.data || { backendError: "Server error" } });
  } finally { dispatch({ type: SET_LOADING, payload: false }); }
};

export const studentLogin = (formData, navigate) => async (dispatch) => {
  dispatch({ type: SET_LOADING, payload: true });
  try {
    const { data } = await API.post("/student/login", formData);
    dispatch({ type: STUDENT_LOGIN, payload: data });
    navigate(data.result.passwordUpdated ? "/student/dashboard" : "/student/update-password");
  } catch (e) {
    dispatch({ type: SET_ERRORS, payload: e.response?.data || { backendError: "Server error" } });
  } finally { dispatch({ type: SET_LOADING, payload: false }); }
};

export const logout = (role, navigate) => (dispatch) => {
  dispatch({ type: LOGOUT });
  navigate("/");
};
