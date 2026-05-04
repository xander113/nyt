import React, { useEffect, useState } from 'react';
import * as ReactDOM from 'react-dom';
import { createRoot } from 'react-dom/client'
import * as $ from 'jquery';
import useWindowResizeThreshold, { AllImages, currentPage, FindImage, FullCurrentDate, GetErrImage, GetErrorMsg, publicImages, QuoteOfTheDay, sparkNotification, yyyy } from './Grabs.jsx';
import { createInertiaApp, Link, usePage } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
// import { InertiaProgress } from '@inertiajs/progress';
import { Inertia } from '@inertiajs/inertia';
import { notification } from 'antd';
import _ from 'lodash';
import { USALProvider } from '@usal/react';
// import '../js/Wow.js';

const csrf = document.querySelector('meta[name="csrf-token"]').content;

const appName = document.querySelector('meta[name="app-name"]').content;

// const currencyName = document.querySelector('meta[name="currency-name"]').content;

createInertiaApp({
    resolve: name => {
        const pages = import.meta.glob(`./Pages/**/*.jsx`, {eager: true})
        return pages[`./Pages/${name}.jsx`]
    },
    setup({el, App, props}) {
        createRoot(el).render(<App {...props}/>);
    }
})

// new WOW().init;

export default function Layout({children, option, contextHolder}) {

    //console.log(option);

    const auth = usePage().props;
    
    let navorigins = [
        // {id: "landing", "title": "Dashboard", "link": "/", "landing": true},
        {id: "about-us", "title": "About Us", "link": "/about-us"},
        {id: "contact", "title": "Contact", "link": "/contact"}
    ];

    let loggedorigins = [
        {id: "home", "title": "Dashboard", "link": "/home"}
    ];

    if (auth.user) {
        navorigins = _.concat(loggedorigins, navorigins);
    }
    
    const landingNav = _.filter(navorigins, (a)=>{return a.landing;});
    let current = location.href.split("/")[3] == ""? "landing" : location.href.split("/")[3];

    const [loading, setLoading] = useState({state: true});
    const [error, setError] = useState({errorType: null, message: GetErrorMsg(null)});
    const [user, setUser] = useState({active: false, person: []});
    const [dashboard, setDash] = useState({active: false, el: null});
    const [popperOpen, setPO] = useState({active: false, anchorEl: null});
    const [navItems, setNavItems] = useState({selected: null, items: navorigins});
    const [alerts, setAlerts] = useState(auth.alerts ?? []); // null-safe: alerts may not be present
    const mobile = useWindowResizeThreshold(640);
    // const [api, contextHolder] = notification.useNotification();

    useEffect(()=>{
        // console.log(currentPage);
        // if (currentPage == navItems.selected.id) {
        //     setNavItems({...navItems, selected: landingNav[0].id});
        // }
        // console.log(children);
        console.log(alerts);
    }, []);

    // useEffect(()=>{
    //     const ni = document.getElementById(`nav-items`);
    //     console.log(window.innerWidth);
    //     if (window.innerWidth <= 640) {
    //         // ni.classList.add("nav-items-mobile");
    //         setMobile(true);
    //     }
    // }, []);

    const HandleClick = (e) => {
        switch (dashboard.active) {
            case true:
                setDash({active: false, el: null});
                break;
            case false:
                setDash({active: true, el: e.currentTarget});
                break;
            default:
                break;
        }
    }

    const LogoutClick = () => {
        Inertia.post(`/api/account/logout`, null, {method: `POST`, onFinish: () => {
            // setError({message: `You're now logged out.`, active: true, type: `info`});
            sparkNotification(`info`, `Wow`, `You're now logged out!`)
            setTimeout(()=>{Inertia.visit(`/`, {method: `GET`})}, 2000)
        }})
    } // <--- will change this later when I work on authentication.

    // ── Derived state ─────────────────────────────────────────────────────────
    // auth.auth.user is the CaseNN user object (shared by HandleInertiaRequests).
    // auth.categories is the global category list for the sections bar.
    const currentUser    = auth.auth?.user ?? null;
    const navCategories  = auth.categories ?? [];
    const canWrite       = currentUser?.role === 'journalist' || currentUser?.role === 'administrator';
    const isAdmin        = currentUser?.role === 'administrator';
    const isJournalist   = currentUser?.role === 'journalist';

    // Today's date for the masthead
    const todayLabel = new Date().toLocaleDateString('en-US', {
        weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
    });

    return(
        <>
        {/* ── Navigation ──────────────────────────────────────────────────────── */}
        {
        option == "no-options"?
        null
        :
        <nav class="main-nav" style={navStyle.nav}>

            {/* ── Masthead row ──────────────────────────────────────────────── */}
            <div style={navStyle.masthead}>

                {/* Left: date (hidden on mobile) */}
                {!mobile && (
                    <span style={navStyle.date}>{todayLabel}</span>
                )}

                {/* Centre: site name */}
                <Link href="/" style={{
                    ...navStyle.siteName,
                    fontSize: mobile ? '1.3rem' : '2rem',
                    flex: mobile ? 1 : 'none',
                }}>
                    Case News Network
                </Link>

                {/* Right: user controls */}
                <div style={navStyle.userArea}>
                    {mobile ? (
                        /* Hamburger button */
                        <button
                            type="button"
                            onClick={HandleClick}
                            aria-label="Open navigation menu"
                            aria-expanded={dashboard.active}
                            style={navStyle.hamburger}
                        >
                            <span style={{
                                ...navStyle.bar,
                                transform: dashboard.active ? 'translateY(7px) rotate(45deg)' : 'none',
                            }}/>
                            <span style={{
                                ...navStyle.bar,
                                opacity: dashboard.active ? 0 : 1,
                            }}/>
                            <span style={{
                                ...navStyle.bar,
                                transform: dashboard.active ? 'translateY(-7px) rotate(-45deg)' : 'none',
                            }}/>
                        </button>
                    ) : currentUser ? (
                        /* Authenticated desktop controls */
                        <>
                            <span style={navStyle.userName}>{currentUser.name}</span>
                            {isJournalist && (
                                <Link href="/journalist" style={navStyle.textLink}>
                                    My Articles
                                </Link>
                            )}
                            {isAdmin && (
                                <Link href="/admin" style={navStyle.textLink}>
                                    Admin
                                </Link>
                            )}
                            {canWrite && (
                                <Link href="/articles/create" style={navStyle.pillBtn}>
                                    Write
                                </Link>
                            )}
                            <button type="button" onClick={LogoutClick} style={navStyle.outlineBtn}>
                                Sign Out
                            </button>
                        </>
                    ) : (
                        /* Guest desktop controls */
                        <>
                            <Link href="/login"    style={navStyle.textLink}>Sign In</Link>
                            <Link href="/register" style={navStyle.pillBtn}>Subscribe</Link>
                        </>
                    )}
                </div>
            </div>

            {/* ── Sections bar (desktop) ────────────────────────────────────── */}
            {!mobile && (
                <div style={navStyle.sectionsBar}>
                    <Link href="/articles" style={navStyle.sectionLink}>All</Link>
                    {navCategories.map(cat => (
                        <Link
                            key={cat.id}
                            href={`/category/${cat.slug}`}
                            style={navStyle.sectionLink}
                        >
                            {cat.name}
                        </Link>
                    ))}
                    {/* Role-specific quick links in the sections bar */}
                    {canWrite && (
                        <Link href="/articles/create" style={{...navStyle.sectionLink, marginLeft: 'auto', fontStyle: 'italic'}}>
                            + New Article
                        </Link>
                    )}
                    {isAdmin && (
                        <Link href="/admin" style={{...navStyle.sectionLink, ...(canWrite ? {} : {marginLeft: 'auto'})}}>
                            Admin Panel
                        </Link>
                    )}
                </div>
            )}

            {/* ── Mobile dropdown menu ─────────────────────────────────────── */}
            {mobile && dashboard.active && (
                <div style={navStyle.mobileMenu}>
                    <Link href="/articles" style={navStyle.mobileLink} onClick={()=>setDash({active:false,el:null})}>
                        All Stories
                    </Link>
                    {navCategories.map(cat => (
                        <Link
                            key={cat.id}
                            href={`/category/${cat.slug}`}
                            style={navStyle.mobileLink}
                            onClick={()=>setDash({active:false,el:null})}
                        >
                            {cat.name}
                        </Link>
                    ))}

                    <div style={navStyle.mobileDivider}/>

                    {currentUser ? (
                        <>
                            <span style={navStyle.mobileUserLabel}>{currentUser.name}</span>
                            {canWrite && (
                                <Link href="/articles/create" style={navStyle.mobileLink} onClick={()=>setDash({active:false,el:null})}>
                                    Write Article
                                </Link>
                            )}
                            {isJournalist && (
                                <Link href="/journalist" style={navStyle.mobileLink} onClick={()=>setDash({active:false,el:null})}>
                                    My Articles
                                </Link>
                            )}
                            {isAdmin && (
                                <Link href="/admin" style={navStyle.mobileLink} onClick={()=>setDash({active:false,el:null})}>
                                    Admin Panel
                                </Link>
                            )}
                            <button
                                type="button"
                                onClick={()=>{setDash({active:false,el:null});LogoutClick();}}
                                style={{...navStyle.mobileLink, color:'#dc2626', background:'none', border:'none', textAlign:'left', width:'100%', cursor:'pointer', fontFamily:'inherit'}}
                            >
                                Sign Out
                            </button>
                        </>
                    ) : (
                        <>
                            <Link href="/login"    style={navStyle.mobileLink} onClick={()=>setDash({active:false,el:null})}>Sign In</Link>
                            <Link href="/register" style={navStyle.mobileLink} onClick={()=>setDash({active:false,el:null})}>Subscribe</Link>
                        </>
                    )}
                </div>
            )}

            {/* ── Alert banners (original logic, unchanged) ─────────────────── */}
            {
            alerts?.length >= 1?
            <>
            {
            alerts.map((alert)=>(
                <>
                <div className={`alert alert-${alert.type}`}>
                    <span style={{marginRight: `.5rem`}}>{alert.emoji}</span>
                    <p style={{fontWeight: `800`, marginRight: `.5rem`}}>{alert.title}</p>
                    <p style={{fontSize: `.9rem`}}>{alert.body}</p>
                </div>
                </>
            ))
            }
            </>
            :
            null
            }
        </nav>
        }
        <>
        <USALProvider>
        <main class="relative mb-4 min-h-screen" id="root" style={{justifyContent: `start`}}>
            {contextHolder}
            {children}
        </main>
        </USALProvider>
        </>
        </>
    );
}

// ── Navigation styles ─────────────────────────────────────────────────────────

const navStyle = {
    nav: {
        background: '#fff',
        borderBottom: '2px solid #111',
        position: 'sticky',
        top: 0,
        zIndex: 200,
        fontFamily: 'inherit',
    },
    masthead: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0.6rem 1.5rem',
        borderBottom: '1px solid #e5e7eb',
        gap: '1rem',
    },
    date: {
        fontSize: '0.7rem',
        color: '#6b7280',
        whiteSpace: 'nowrap',
        minWidth: '200px',
        flexShrink: 0,
    },
    siteName: {
        fontFamily: "'Instrument Serif', serif",
        fontWeight: 700,
        color: '#111',
        textDecoration: 'none',
        letterSpacing: '-0.01em',
        lineHeight: 1,
        flexShrink: 0,
    },
    userArea: {
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        minWidth: '200px',
        justifyContent: 'flex-end',
        flexShrink: 0,
    },
    userName: {
        fontSize: '0.78rem',
        color: '#374151',
        maxWidth: '120px',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
    },
    textLink: {
        fontSize: '0.78rem',
        color: '#374151',
        textDecoration: 'none',
        whiteSpace: 'nowrap',
    },
    pillBtn: {
        fontSize: '0.78rem',
        color: '#fff',
        background: '#111',
        padding: '0.25rem 0.7rem',
        textDecoration: 'none',
        whiteSpace: 'nowrap',
        display: 'inline-block',
        lineHeight: '1.4',
    },
    outlineBtn: {
        fontSize: '0.78rem',
        color: '#374151',
        background: 'none',
        border: '1px solid #d1d5db',
        padding: '0.2rem 0.55rem',
        cursor: 'pointer',
        whiteSpace: 'nowrap',
        fontFamily: 'inherit',
        lineHeight: '1.4',
    },
    hamburger: {
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        padding: '0.25rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '5px',
        alignItems: 'center',
        justifyContent: 'center',
    },
    bar: {
        display: 'block',
        width: '22px',
        height: '2px',
        background: '#111',
        transition: 'transform 0.2s ease, opacity 0.2s ease',
    },
    sectionsBar: {
        display: 'flex',
        alignItems: 'center',
        padding: '0 1.5rem',
        overflowX: 'auto',
        scrollbarWidth: 'none',
    },
    sectionLink: {
        display: 'inline-block',
        padding: '0.45rem 0.75rem',
        fontSize: '0.72rem',
        color: '#111',
        textDecoration: 'none',
        textTransform: 'uppercase',
        letterSpacing: '0.07em',
        fontWeight: 600,
        whiteSpace: 'nowrap',
        flexShrink: 0,
        borderRight: '1px solid #e5e7eb',
    },
    mobileMenu: {
        background: '#fff',
        borderTop: '1px solid #e5e7eb',
        display: 'flex',
        flexDirection: 'column',
    },
    mobileLink: {
        display: 'block',
        padding: '0.8rem 1.25rem',
        fontSize: '0.9rem',
        color: '#111',
        textDecoration: 'none',
        borderBottom: '1px solid #f3f4f6',
    },
    mobileDivider: {
        height: '1px',
        background: '#d1d5db',
        margin: '0.25rem 0',
    },
    mobileUserLabel: {
        display: 'block',
        padding: '0.5rem 1.25rem',
        fontSize: '0.72rem',
        color: '#6b7280',
        textTransform: 'uppercase',
        letterSpacing: '0.07em',
        fontWeight: 600,
    },
};

{/** There appears to be an error with fetching this page; Maybe you type it in wrong??? */}

// const appRoot = createRoot(document.getElementById(`root`))

// const quoteRoot = createRoot(document.getElementById(`qotd`))

// if (document.getElementById(`eimg-r`)) {
//     createRoot(document.getElementById(`eimg-r`)).render(<GetErrorImage/>);
// }

// if (document.getElementById(`utb`)) {
//     createRoot(document.getElementById(`utb`)).render(<UserToolbar/>);
// }

// if (document.getElementById(`qotd`)) {
//     quoteRoot.render(<QuoteOfDay/>);
// }

// if (document.getElementById('example')) {
//     appRoot.render(<Example/>);
// }

// if (document.getElementById(`createProject`)) {
//     appRoot.render(<CreateProject/>);
// }
