import { createStore, applyMiddleware, combineReducers } from "redux";
import { thunk } from "redux-thunk";
import adminReducer   from "./reducers/adminReducer";
import facultyReducer from "./reducers/facultyReducer";
import studentReducer from "./reducers/studentReducer";

const rootReducer = combineReducers({
  admin:   adminReducer,
  faculty: facultyReducer,
  student: studentReducer,
});

const store = createStore(rootReducer, applyMiddleware(thunk));
export default store;
