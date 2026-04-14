import {useEffect, useReducer} from "react";
import Header from "./components/Header";
import Mainn from "./components/Mainn";
import Loader from "./components/Loader";
import Error from "./components/Error";
import StartScreen from "./components/StartScreen";
import Question from "./components/Question";
import NextButton from "./components/NextButton";

const initialState = {
  questions: [],

  status: "loading",
  index: 0,
  answer: null,
  points: 0,
};

function reducer(state, action) {
  switch (action.type) {
    case "dataRecieved":
      return {...state, questions: action.payload, status: "ready"};

    case "dataFailed":
      return {...state, status: "error"};

    case "start":
      return {...state, status: "active"};

    case "newAnswer":
      const question = state.questions.at(state.index);

      return {
        ...state,
        answer: action.payload,
        points:
          action.payload === question.correctOption
            ? state.points + question.point
            : state.points,
      };

    case "nextQuestion":
      return {...state, index: state.index + 1};

    default:
      throw new Error("Unknown action");
  }
}

function App() {
  const [{questions, status, index, answer}, dispatch] = useReducer(
    reducer,
    initialState,
  );

  const numQuestions = questions.length;

  useEffect(function () {
    fetch("http://localhost:8000/questions")
      .then((res) => res.json())
      .then((data) => dispatch({type: "dataRecieved", payload: data}))
      .catch((err) => dispatch({type: "dataFailed"}));
  }, []);
  return (
    <div className="app">
      <Header />

      <Mainn>
        {status === "loading" && <Loader />}
        {status === "error" && <Error />}
        {status === "ready" && (
          <StartScreen numQuestions={numQuestions} dispatch={dispatch} />
        )}
        {status === "active" && (
          <>
            <Question
              question={questions[index]}
              dispatch={dispatch}
              answer={answer}
            />

            <NextButton dispatch={dispatch} answer={answer} />
          </>
        )}
      </Mainn>
    </div>
  );
}

export default App;
