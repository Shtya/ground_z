'use client';

import React, { useState } from 'react';
import Header from '@/components/molecules/Header';
import { Toaster } from 'react-hot-toast';



export default function LayoutShell({ children }) {
	return (
		<main >
			<Header />
			<div> {children} </div>

			<Toaster position="top-center" />
		</main>
	);
}



