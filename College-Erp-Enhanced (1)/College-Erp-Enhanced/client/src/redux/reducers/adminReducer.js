import { ADMIN_LOGIN, LOGOUT, UPDATE_ADMIN, SET_ERRORS, SET_LOADING } from "../actionTypes";
const init = {
  authData: JSON.parse(localStorage.getItem("admin")) || null,
  loading: false,
  errors: {},
};
export default function adminReducer(state = init, action) {
  switch(action.type) {
    case ADMIN_LOGIN:    localStorage.setItem("admin", JSON.stringify(action.payload)); return { ...state, authData: action.payload, errors: {} };
    case LOGOUT:         localStorage.removeItem("admin"); return { ...state, authData: null };
    case UPDATE_ADMIN:   localStorage.setItem("admin", JSON.stringify({ ...state.authData, result: action.payload })); return { ...state, authData: { ...state.authData, result: action.payload } };
    case SET_ERRORS:     return { ...state, errors: action.payload };
    case SET_LOADING:    return { ...state, loading: action.payload };
    default:             return state;
  }
}
