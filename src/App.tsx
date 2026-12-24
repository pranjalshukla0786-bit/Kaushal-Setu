import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Overview from './pages/Overview';
import Demand from './pages/Demand';
import SkillGaps from './pages/SkillGaps';
import TrainingPlan from './pages/TrainingPlan';
import EmployerValidation from './pages/EmployerValidation';
import CareerPathways from './pages/CareerPathways';

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/overview" replace />} />
          <Route path="/overview" element={<Overview />} />
          <Route path="/demand" element={<Demand />} />
          <Route path="/skill-gaps" element={<SkillGaps />} />
          <Route path="/training-plan" element={<TrainingPlan />} />
          <Route path="/employer-validation" element={<EmployerValidation />} />
          <Route path="/career-pathways" element={<CareerPathways />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
