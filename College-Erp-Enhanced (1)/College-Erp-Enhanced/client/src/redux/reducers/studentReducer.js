import { STUDENT_LOGIN, LOGOUT, UPDATE_STUDENT, SET_ERRORS, SET_LOADING } from "../actionTypes";
const init = {
  authData: JSON.parse(localStorage.getItem("student")) || null,
  loading: false, errors: {},
};
export default function studentReducer(state = init, action) {
  switch(action.type) {
    case STUDENT_LOGIN:   localStorage.setItem("student", JSON.stringify(action.payload)); return { ...state, authData: action.payload, errors: {} };
    case LOGOUT:          localStorage.removeItem("student"); return { ...state, authData: null };
    case UPDATE_STUDENT:  localStorage.setItem("student", JSON.stringify({ ...state.authData, result: action.payload })); return { ...state, authData: { ...state.authData, result: action.payload } };
    case SET_ERRORS:      return { ...state, errors: action.payload };
    case SET_LOADING:     return { ...state, loading: action.payload };
    default:              return state;
  }
}
