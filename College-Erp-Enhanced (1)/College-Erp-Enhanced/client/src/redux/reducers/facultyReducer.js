import { FACULTY_LOGIN, LOGOUT, UPDATE_FACULTY, SET_ERRORS, SET_LOADING } from "../actionTypes";
const init = {
  authData: JSON.parse(localStorage.getItem("faculty")) || null,
  loading: false, errors: {},
};
export default function facultyReducer(state = init, action) {
  switch(action.type) {
    case FACULTY_LOGIN:   localStorage.setItem("faculty", JSON.stringify(action.payload)); return { ...state, authData: action.payload, errors: {} };
    case LOGOUT:          localStorage.removeItem("faculty"); return { ...state, authData: null };
    case UPDATE_FACULTY:  localStorage.setItem("faculty", JSON.stringify({ ...state.authData, result: action.payload })); return { ...state, authData: { ...state.authData, result: action.payload } };
    case SET_ERRORS:      return { ...state, errors: action.payload };
    case SET_LOADING:     return { ...state, loading: action.payload };
    default:              return state;
  }
}
