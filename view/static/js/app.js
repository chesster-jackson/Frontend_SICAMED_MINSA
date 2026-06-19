/**
 * SICAMED - Versión para el profesor
 * Simula todas las funciones con arreglos en memoria
 */

document.addEventListener('DOMContentLoaded', function() {
    console.log('🩺 SICAMED - Versión para el profesor');

    // ============================================================
    // ARREGLOS EN MEMORIA (SE BORRAN AL RECARGAR)
    // ============================================================
    let pacientes = [
        { cedula: '12345678', nombres: 'María Elena', apellidos: 'Pérez Gómez', edad: 68, direccion: 'Av. Principal 123', telefono: '987654321', email: 'maria@email.com' },
        { cedula: '87654321', nombres: 'Juan Carlos', apellidos: 'Rodríguez Soto', edad: 72, direccion: 'Calle Secundaria 456', telefono: '912345678', email: 'juan@email.com' }
    ];

    let doctores = [
        { id_doctor: 'CMP-001', nombres: 'Ana', apellidos: 'García Ruiz', edad: 45, cedula: '11111111', especialidad: 'Geriatría', telefono: '999888777', email: 'ana@minsa.gob.pe' },
        { id_doctor: 'CMP-002', nombres: 'Carlos', apellidos: 'Mendoza Ríos', edad: 50, cedula: '22222222', especialidad: 'Cardiología', telefono: '999888776', email: 'carlos@minsa.gob.pe' }
    ];

    let citas = [];

    // ============================================================
    // FUNCIÓN DE ALERTA
    // ============================================================
    function mostrarAlerta(mensaje, tipo = 'success') {
        const alertasViejas = document.querySelectorAll('.alerta-flotante');
        alertasViejas.forEach(el => el.remove());

        const colores = {
            success: 'bg-success text-white',
            danger: 'bg-danger text-white',
            warning: 'bg-warning text-dark',
            info: 'bg-info text-white'
        };

        const iconos = {
            success: 'bi-check-circle',
            danger: 'bi-exclamation-triangle',
            warning: 'bi-exclamation-circle',
            info: 'bi-info-circle'
        };

        const alerta = document.createElement('div');
        alerta.className = `alerta-flotante position-fixed top-0 start-50 translate-middle-x mt-4 px-4 py-3 rounded-3 shadow-lg ${colores[tipo] || colores.success}`;
        alerta.style.zIndex = '9999';
        alerta.style.minWidth = '300px';
        alerta.style.maxWidth = '90%';
        alerta.style.transition = 'all 0.3s ease';
        alerta.innerHTML = `
            <div class="d-flex align-items-center gap-2">
                <i class="bi ${iconos[tipo] || iconos.success} fs-5"></i>
                <span class="fw-semibold">${mensaje}</span>
                <button type="button" class="btn-close btn-close-white ms-2" onclick="this.parentElement.parentElement.remove()"></button>
            </div>
        `;

        document.body.appendChild(alerta);

        setTimeout(() => {
            alerta.style.opacity = '0';
            alerta.style.transform = 'translateY(-20px)';
            setTimeout(() => alerta.remove(), 300);
        }, 4000);
    }

    // ============================================================
    // NAVEGACIÓN ACTIVA
    // ============================================================
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.navbar-nav .nav-link').forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPage) {
            link.classList.add('active');
        }
    });

    // ============================================================
    // CARGAR SELECTS
    // ============================================================
    function cargarSelects() {
        const selectPaciente = document.querySelector('#pacienteCita');
        if (selectPaciente) {
            selectPaciente.innerHTML = '<option value="">Seleccionar paciente...</option>';
            pacientes.forEach(p => {
                const option = document.createElement('option');
                option.value = p.cedula;
                option.textContent = `${p.nombres} ${p.apellidos} - ${p.cedula}`;
                selectPaciente.appendChild(option);
            });
        }

        const selectDoctor = document.querySelector('#doctorCita');
        if (selectDoctor) {
            selectDoctor.innerHTML = '<option value="">Seleccionar doctor...</option>';
            doctores.forEach(d => {
                const option = document.createElement('option');
                option.value = d.id_doctor;
                option.textContent = `Dr. ${d.nombres} ${d.apellidos} - ${d.especialidad}`;
                selectDoctor.appendChild(option);
            });
        }

        const filtroDoctor = document.querySelector('#filtroDoctor');
        if (filtroDoctor) {
            filtroDoctor.innerHTML = '<option value="">Todos los médicos</option>';
            doctores.forEach(d => {
                const option = document.createElement('option');
                option.value = d.id_doctor;
                option.textContent = `Dr. ${d.nombres} ${d.apellidos}`;
                filtroDoctor.appendChild(option);
            });
        }
    }

    // ============================================================
    // CARGAR HISTORIAL
    // ============================================================
    function cargarHistorial() {
        const tbody = document.querySelector('#tablaHistorial');
        if (!tbody) return;

        if (citas.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center text-muted py-4">
                        <i class="bi bi-inbox fs-3 d-block mb-2"></i>
                        No hay citas registradas
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = '';
        citas.forEach(c => {
            const paciente = pacientes.find(p => p.cedula === c.cedula_paciente);
            const doctor = doctores.find(d => d.id_doctor === c.id_doctor);

            const estados = {
                'pendiente': 'badge bg-warning',
                'confirmada': 'badge bg-success',
                'completada': 'badge bg-info',
                'cancelada': 'badge bg-danger'
            };

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><span class="fw-semibold">${c.fecha}</span></td>
                <td>${paciente ? `${paciente.nombres} ${paciente.apellidos}` : c.cedula_paciente}</td>
                <td>${doctor ? `Dr. ${doctor.nombres} ${doctor.apellidos}` : c.id_doctor}</td>
                <td>${c.observaciones || 'Sin diagnóstico'}</td>
                <td>${c.duracion} min</td>
                <td><span class="${estados[c.estado] || 'badge bg-secondary'} rounded-pill">${c.estado}</span></td>
            `;
            tbody.appendChild(tr);
        });
    }

    // ============================================================
    // REGISTRAR PACIENTE
    // ============================================================
    const formPaciente = document.querySelector('#formRegistroPaciente');
    if (formPaciente) {
        formPaciente.addEventListener('submit', function(e) {
            e.preventDefault();

            // Validar campos
            let isValid = true;
            const requiredFields = this.querySelectorAll('[required]');
            requiredFields.forEach(field => {
                if (!field.value.trim()) {
                    field.classList.add('is-invalid');
                    isValid = false;
                } else {
                    field.classList.remove('is-invalid');
                }
            });

            if (!isValid) {
                mostrarAlerta('Complete todos los campos.', 'danger');
                return;
            }

            // Crear paciente
            const nuevoPaciente = {
                cedula: document.querySelector('#cedula').value.trim(),
                nombres: document.querySelector('#nombres').value.trim(),
                apellidos: document.querySelector('#apellidos').value.trim(),
                edad: parseInt(document.querySelector('#edad').value),
                direccion: document.querySelector('#direccion').value.trim(),
                telefono: document.querySelector('#telefono').value.trim() || '',
                email: document.querySelector('#email').value.trim() || ''
            };

            pacientes.push(nuevoPaciente);
            mostrarAlerta(`✅ Paciente ${nuevoPaciente.nombres} registrado correctamente.`, 'success');
            formPaciente.reset();
            cargarSelects();
            cargarHistorial();
        });
    }

    // ============================================================
    // REGISTRAR DOCTOR
    // ============================================================
    const formDoctor = document.querySelector('#formRegistroDoctor');
    if (formDoctor) {
        formDoctor.addEventListener('submit', function(e) {
            e.preventDefault();

            let isValid = true;
            const requiredFields = this.querySelectorAll('[required]');
            requiredFields.forEach(field => {
                if (!field.value.trim()) {
                    field.classList.add('is-invalid');
                    isValid = false;
                } else {
                    field.classList.remove('is-invalid');
                }
            });

            if (!isValid) {
                mostrarAlerta('Complete todos los campos.', 'danger');
                return;
            }

            const nuevoDoctor = {
                id_doctor: document.querySelector('#idDoctor').value.trim(),
                nombres: document.querySelector('#nombreDoctor').value.trim(),
                apellidos: document.querySelector('#apellidoDoctor').value.trim(),
                edad: parseInt(document.querySelector('#edadDoctor').value),
                cedula: document.querySelector('#cedulaDoctor').value.trim(),
                especialidad: document.querySelector('#especialidad').value,
                telefono: document.querySelector('#telefonoDoctor').value.trim() || '',
                email: document.querySelector('#emailDoctor').value.trim() || ''
            };

            doctores.push(nuevoDoctor);
            mostrarAlerta(`✅ Doctor ${nuevoDoctor.nombres} registrado correctamente.`, 'success');
            formDoctor.reset();
            cargarSelects();
            cargarHistorial();
        });
    }

    // ============================================================
    // BUSCAR PACIENTE
    // ============================================================
    const formBuscar = document.querySelector('#formBuscarPaciente');
    if (formBuscar) {
        formBuscar.addEventListener('submit', function(e) {
            e.preventDefault();

            const cedula = document.querySelector('#cedulaBuscar').value.trim();
            if (!cedula) {
                mostrarAlerta('Ingrese una cédula.', 'warning');
                return;
            }

            const paciente = pacientes.find(p => p.cedula === cedula);

            if (paciente) {
                document.querySelector('#nombreMostrado').textContent = `${paciente.nombres} ${paciente.apellidos}`;
                document.querySelector('#cedulaMostrada').textContent = paciente.cedula;
                document.querySelector('#edadMostrada').textContent = `${paciente.edad} años`;
                document.querySelector('#telefonoMostrado').textContent = paciente.telefono || 'No registrado';
                document.querySelector('#direccionMostrada').textContent = paciente.direccion || 'No registrada';
                document.querySelector('#emailMostrado').textContent = paciente.email || 'No registrado';
                mostrarAlerta('✅ Paciente encontrado.', 'success');
            } else {
                ['nombreMostrado', 'cedulaMostrada', 'edadMostrada', 'telefonoMostrado', 'direccionMostrada', 'emailMostrado']
                    .forEach(id => document.querySelector('#' + id).textContent = '---');
                mostrarAlerta('❌ Paciente no encontrado.', 'danger');
            }
        });
    }

    // ============================================================
    // ACTUALIZAR PACIENTE
    // ============================================================
    const formBuscarActualizar = document.querySelector('#formBuscarActualizar');
    if (formBuscarActualizar) {
        formBuscarActualizar.addEventListener('submit', function(e) {
            e.preventDefault();

            const cedula = document.querySelector('#cedulaActualizar').value.trim();
            if (!cedula) {
                mostrarAlerta('Ingrese una cédula.', 'warning');
                return;
            }

            const paciente = pacientes.find(p => p.cedula === cedula);

            if (paciente) {
                document.querySelector('#nombrePacienteEdit').textContent = `${paciente.nombres} ${paciente.apellidos}`;
                document.querySelector('#cedulaPacienteEdit').textContent = paciente.cedula;
                document.querySelector('#nombresEdit').value = paciente.nombres;
                document.querySelector('#apellidosEdit').value = paciente.apellidos;
                document.querySelector('#edadEdit').value = paciente.edad;
                document.querySelector('#cedulaEdit').value = paciente.cedula;
                document.querySelector('#direccionEdit').value = paciente.direccion || '';
                document.querySelector('#telefonoEdit').value = paciente.telefono || '';
                document.querySelector('#emailEdit').value = paciente.email || '';
                mostrarAlerta('✅ Paciente cargado para actualizar.', 'success');
            } else {
                mostrarAlerta('❌ Paciente no encontrado.', 'danger');
            }
        });
    }

    const formActualizar = document.querySelector('#formActualizarPaciente');
    if (formActualizar) {
        formActualizar.addEventListener('submit', function(e) {
            e.preventDefault();

            const cedula = document.querySelector('#cedulaEdit').value;
            if (!cedula) {
                mostrarAlerta('Primero busque un paciente.', 'warning');
                return;
            }

            const index = pacientes.findIndex(p => p.cedula === cedula);
            if (index === -1) {
                mostrarAlerta('Paciente no encontrado.', 'danger');
                return;
            }

            pacientes[index] = {
                cedula: cedula,
                nombres: document.querySelector('#nombresEdit').value.trim(),
                apellidos: document.querySelector('#apellidosEdit').value.trim(),
                edad: parseInt(document.querySelector('#edadEdit').value),
                direccion: document.querySelector('#direccionEdit').value.trim(),
                telefono: document.querySelector('#telefonoEdit').value.trim() || '',
                email: document.querySelector('#emailEdit').value.trim() || ''
            };

            mostrarAlerta('✅ Paciente actualizado correctamente.', 'success');
            cargarSelects();
            cargarHistorial();
        });
    }

    // ============================================================
    // AGENDAR CITA
    // ============================================================
    const formCita = document.querySelector('#formAgendarCita');
    if (formCita) {
        formCita.addEventListener('submit', function(e) {
            e.preventDefault();

            let isValid = true;
            const requiredFields = this.querySelectorAll('[required]');
            requiredFields.forEach(field => {
                if (!field.value.trim()) {
                    field.classList.add('is-invalid');
                    isValid = false;
                } else {
                    field.classList.remove('is-invalid');
                }
            });

            if (!isValid) {
                mostrarAlerta('Seleccione paciente, doctor, fecha y hora.', 'danger');
                return;
            }

            const nuevaCita = {
                id: Date.now(),
                cedula_paciente: document.querySelector('#pacienteCita').value,
                id_doctor: document.querySelector('#doctorCita').value,
                fecha: document.querySelector('#fechaCita').value,
                hora: document.querySelector('#horaCita').value,
                duracion: parseInt(document.querySelector('#duracionCita').value),
                estado: 'pendiente',
                observaciones: document.querySelector('#observacionesCita').value.trim() || ''
            };

            citas.push(nuevaCita);
            mostrarAlerta('✅ Cita agendada correctamente.', 'success');
            formCita.reset();
            cargarHistorial();
        });
    }

    // ============================================================
    // LIMPIAR VALIDACIONES
    // ============================================================
    document.querySelectorAll('input, select, textarea').forEach(field => {
        field.addEventListener('input', function() {
            if (this.classList.contains('is-invalid')) {
                this.classList.remove('is-invalid');
            }
        });
    });

    // ============================================================
    // INICIALIZAR
    // ============================================================
    cargarSelects();
    cargarHistorial();

    console.log('✅ SICAMED - Versión para el profesor lista.');
});