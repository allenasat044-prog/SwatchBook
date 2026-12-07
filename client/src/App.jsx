import { Route, Routes } from 'react-router-dom';
import { GuestOnly, ProtectedRoute } from './components/RouteGuards.jsx';
import Layout from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Templates from './pages/Templates.jsx';
import TemplateDetail from './pages/TemplateDetail.jsx';
import PreviewPage from './pages/PreviewPage.jsx';
import Playground from './pages/Playground.jsx';
import KitBuilder from './pages/KitBuilder.jsx';
import Themes from './pages/Themes.jsx';
import ThemeEditor from './pages/ThemeEditor.jsx';
import NewTemplate from './pages/NewTemplate.jsx';
import EditTemplate from './pages/EditTemplate.jsx';
import Members from './pages/Members.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <Routes>
      <Route element={<GuestOnly />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="templates" element={<Templates />} />
          <Route path="templates/new" element={<NewTemplate />} />
          <Route path="templates/:id" element={<TemplateDetail />} />
          <Route path="templates/:id/preview" element={<PreviewPage />} />
          <Route path="playground" element={<Playground />} />
          <Route path="playground/new" element={<KitBuilder />} />
          <Route path="playground/:id" element={<KitBuilder />} />
          <Route path="themes" element={<Themes />} />
          <Route path="themes/new" element={<ThemeEditor />} />
          <Route path="themes/:id/edit" element={<ThemeEditor />} />
          <Route path="templates/:id/edit" element={<EditTemplate />} />
          <Route element={<ProtectedRoute adminOnly />}>
            <Route path="members" element={<Members />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
