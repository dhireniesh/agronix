import Sidebar from './Sidebar';
import AnimatedBackground from './AnimatedBackground';

const Layout = ({ children }: { children: React.ReactNode }) => {
    return (
        <AnimatedBackground type="dashboard">
            <div className="flex h-screen overflow-hidden bg-transparent relative z-10">
                <Sidebar />
                <main className="flex-1 h-screen overflow-y-auto p-8">
                    {children}
                </main>
            </div>
        </AnimatedBackground>
    );
};

export default Layout;
